import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../lib/content';

// Every indexable page. Static pages are listed here; guides are added automatically.
const staticPages = [
  { path: '/', priority: '1.0' },
  { path: '/gids', priority: '0.7' },
  { path: '/contact', priority: '0.6' },
  { path: '/privacy', priority: '0.3' },
];

export const GET: APIRoute = async () => {
  const today = new Date().toISOString().slice(0, 10);
  const guides = await getCollection('gidsen');
  const pages = [
    ...staticPages.map((p) => ({ ...p, lastmod: today })),
    ...guides.map((g) => ({
      path: `/gids/${g.id}`,
      priority: '0.8',
      lastmod: g.data.updated.toISOString().slice(0, 10),
    })),
  ];
  const urls = pages
    .map(
      ({ path, priority, lastmod }) =>
        `  <url>\n    <loc>${new URL(path, site.url).href}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`,
    )
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
