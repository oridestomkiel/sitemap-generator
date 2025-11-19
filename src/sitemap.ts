import { PageInfo } from './crawler.js';

export function generateSitemap(pages: PageInfo[]): string {
  const header = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  const footer = `</urlset>`;

  const urls = pages
    .map((page) => {
      const lastmod = page.lastModified
        ? `\n    <lastmod>${new Date(page.lastModified).toISOString()}</lastmod>`
        : '';

      const changefreq = page.changeFreq
        ? `\n    <changefreq>${page.changeFreq}</changefreq>`
        : '';

      const priority = page.priority !== undefined
        ? `\n    <priority>${page.priority.toFixed(1)}</priority>`
        : '';

      return `  <url>
    <loc>${escapeXml(page.url)}</loc>${lastmod}${changefreq}${priority}
  </url>`;
    })
    .join('\n');

  return `${header}\n${urls}\n${footer}`;
}

export function generateSitemapIndex(sitemaps: string[]): string {
  const header = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  const footer = `</sitemapindex>`;

  const maps = sitemaps
    .map((url) => {
      return `  <sitemap>
    <loc>${escapeXml(url)}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>`;
    })
    .join('\n');

  return `${header}\n${maps}\n${footer}`;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return char;
    }
  });
}
