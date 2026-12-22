import { ROUTES } from '../config/constants';

const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getSitemap = (request: Request) => {
  const baseUrl = new URL(request.url).origin;
  const currentDate = formatDate(new Date());

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}${ROUTES.HOME}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}${ROUTES.ABOUT}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}${ROUTES.POLICIES}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;

  return new Response(sitemap, { headers: { 'Content-Type': 'application/xml' } });
};
