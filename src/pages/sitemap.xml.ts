import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getPublishedPosts, getPostUrl } from '../lib/posts';
import { absoluteUrl, escapeXml } from '../lib/site';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const essays = await getCollection('essays');
  const pages = [
    ...['/', '/blog/', '/essays/', '/resume/'].map(path => ({ path, modified: undefined as Date | undefined })),
    ...posts.map(post => ({ path: getPostUrl(post), modified: post.data.updatedDate ?? post.data.pubDate })),
    ...essays.map(essay => ({ path: `/essays/${essay.id}/`, modified: essay.data.updatedDate ?? essay.data.pubDate })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ path, modified }) => `<url><loc>${escapeXml(absoluteUrl(path))}</loc>${modified ? `<lastmod>${modified.toISOString()}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
