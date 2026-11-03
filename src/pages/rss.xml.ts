import type { APIRoute } from 'astro';
import { getPublishedPosts, getPostUrl } from '../lib/posts';
import { SITE_NAME, SITE_URL, SITE_DESCRIPTION, absoluteUrl, escapeXml } from '../lib/site';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${escapeXml(SITE_NAME)}</title><link>${SITE_URL}/</link>
<description>${escapeXml(SITE_DESCRIPTION)}</description><language>zh-cn</language>
<atom:link href="${absoluteUrl('/rss.xml')}" rel="self" type="application/rss+xml"/>
${posts.map(post => {
  const url = escapeXml(absoluteUrl(getPostUrl(post)));
  return `<item><title>${escapeXml(post.data.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${post.data.pubDate.toUTCString()}</pubDate><description>${escapeXml(post.data.description)}</description></item>`;
}).join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
