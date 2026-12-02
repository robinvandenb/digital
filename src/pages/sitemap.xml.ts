import type { APIRoute } from 'astro';
import { site } from '../lib/content';

// Every indexable page. Add new pages here.
const pages = [
  { path: '/', priority: '1.0' },
  { path: '/contact', priority: '0.6' },
  { path: '/privacy', priority: '0.3' },
];

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = pages
    .map(
      ({ path, priority }) =>
        `  <url>\n    <loc>${new URL(path, site.url).href}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`,
    )
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
