export function generateSitemap(pages) {
  const baseUrl = 'https://petfood.com';
  
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${pages.map(page => `
  <url>
    <loc>${baseUrl}${page.path}</loc>
    <lastmod>${page.lastMod}</lastmod>
    <changefreq>${page.changeFreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>
  `).join('')}
</urlset>`;

  return sitemap;
}

// Ejemplo de páginas para el sitemap
export const sitemapPages = [
  {
    path: '/',
    lastMod: '2024-01-15',
    changeFreq: 'daily',
    priority: '1.0'
  },
  {
    path: '/catalogo',
    lastMod: '2024-01-15',
    changeFreq: 'weekly',
    priority: '0.9'
  },
  {
    path: '/login',
    lastMod: '2024-01-15',
    changeFreq: 'monthly',
    priority: '0.3'
  }
];