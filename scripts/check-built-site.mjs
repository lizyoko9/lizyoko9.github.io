import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const root = resolve('dist');
const origin = 'https://lizyoko9.github.io';
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
const htmlFiles = walk(root).filter(file => file.endsWith('.html'));
assert(htmlFiles.length > 0, 'Build the site before checking it.');
const notFoundFile = join(root, '404.html');
const htmlByPath = new Map(htmlFiles.map(file => [file, readFileSync(file, 'utf8')]));
const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const idsIn = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match => decode(match[1])));
let checkedLinks = 0;

function resolveLocal(href, pageUrl) {
  const url = new URL(decode(href), pageUrl);
  if (url.origin !== origin) return;
  let file = join(root, decodeURIComponent(url.pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file) && !url.pathname.split('/').at(-1).includes('.')) file = join(file, 'index.html');
  assert(existsSync(file), pageUrl + ' links to missing resource: ' + href);
  if (url.hash && file.endsWith('.html')) {
    const target = htmlByPath.get(file) ?? readFileSync(file, 'utf8');
    assert(idsIn(target).has(decodeURIComponent(url.hash.slice(1))), pageUrl + ' links to missing anchor: ' + href);
  }
  checkedLinks++;
  return file;
}

for (const [file, html] of htmlByPath) {
  const route = '/' + relative(root, file).split(sep).join('/').replace(/index\.html$/, '');
  const pageUrl = origin + route;
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, route + ': expected one main heading');
  assert(!html.includes('id="site-loader"'), route + ': blocking loader returned');
  if (file === notFoundFile) {
    assert(html.includes('name="robots" content="noindex"'), route + ': expected noindex');
    assert(!html.includes('rel="canonical"'), route + ': error page must not set a canonical');
  } else {
    assert.equal([...html.matchAll(/rel="canonical"/g)].length, 1, route + ': expected one canonical');
    assert(html.includes('rel="canonical" href="' + pageUrl + '"'), route + ': incorrect canonical');
  }
  assert(html.includes('property="og:image"'), route + ': missing sharing image');
  assert(html.includes('name="description"'), route + ': missing description');
  assert(html.includes('id="mobile-menu"'), route + ': missing mobile navigation');
  for (const [pre] of html.matchAll(/<pre\b[^>]*class="astro-code\b[^>]*>/g)) {
    assert(pre.includes('--shiki-dark:'), route + ': missing dark syntax highlighting');
  }
  const allIds = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(allIds).size, allIds.length, route + ': duplicate IDs');
  for (const tag of html.matchAll(/<(?:a|link|script|img|source|video)\b[^>]*>/g)) {
    for (const attr of tag[0].matchAll(/\b(?:href|src)="([^"]*)"/g)) {
      if (attr[1]) resolveLocal(attr[1], pageUrl);
    }
  }
  for (const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(match[1]);
    assert.equal(data['@type'], 'BlogPosting');
    assert.equal(data.url, pageUrl);
    assert(data.datePublished && data.dateModified && data.author.name);
  }
}

const search = JSON.parse(readFileSync(join(root, 'search.json'), 'utf8'));
assert.equal(new Set(search.map(post => post.url)).size, search.length, 'Duplicate search entries');
for (const post of search) resolveLocal(post.url, origin + '/');
const sourceRoot = resolve('src/content/blog');
const sources = walk(sourceRoot).filter(file => /\.(md|mdx)$/.test(file));
const drafts = sources.filter(file => /^draft:\s*true\s*$/m.test(readFileSync(file, 'utf8').split('---')[1] ?? ''));
const sourceOutputs = [readFileSync(join(root, 'search.json'), 'utf8'),
  readFileSync(join(root, 'rss.xml'), 'utf8'), readFileSync(join(root, 'sitemap.xml'), 'utf8'), ...htmlByPath.values()];
for (const file of drafts) {
  const slug = relative(sourceRoot, file).split(sep).join('/').replace(/\.(md|mdx)$/, '').toLowerCase();
  const route = '/blog/' + slug + '/';
  assert(!existsSync(join(root, route, 'index.html')), 'Draft route was generated: ' + route);
  assert(sourceOutputs.every(output => !output.includes(route)), 'Draft is still linked: ' + route);
}
const publishedSearch = search.filter(post => post.url.startsWith('/blog/'));
assert.equal(publishedSearch.length, sources.length - drafts.length, 'Search does not match published collection');
const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => decode(match[1]));
const publishedHtmlFiles = htmlFiles.filter(file => file !== notFoundFile);
assert.equal(new Set(sitemapUrls).size, publishedHtmlFiles.length, 'Sitemap must cover every published page once');
for (const url of sitemapUrls) assert.notEqual(resolveLocal(url, origin), notFoundFile, 'Sitemap must exclude the error page');
const rss = readFileSync(join(root, 'rss.xml'), 'utf8');
assert.equal([...rss.matchAll(/<item>/g)].length, publishedSearch.length, 'RSS does not match published collection');
assert(readFileSync(join(root, 'robots.txt'), 'utf8').includes(origin + '/sitemap.xml'));
assert(statSync(join(root, 'favicon.png')).size < 20_000, 'Favicon is unexpectedly large');
console.log('Site checks passed: ' + htmlFiles.length + ' pages, ' + publishedSearch.length +
  ' published articles, ' + drafts.length + ' excluded drafts, ' + checkedLinks + ' local links/resources.');
