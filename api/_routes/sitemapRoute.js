import mongoose from 'mongoose';
import Product from '../_models/Product.js';
import { assertSafeDatabaseForLocal } from '../_utils/dbGuard.js';

const SITEMAP_STATIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/collection', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/faq', changefreq: 'monthly', priority: '0.6' },
  { path: '/testimonials', changefreq: 'weekly', priority: '0.7' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
];

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export async function sitemapHandler(_req, res) {
  const baseUrl = (
    process.env.SITE_URL ||
    process.env.VITE_SITE_URL ||
    'https://happybunk.com'
  ).replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);

  const entries = SITEMAP_STATIC_ROUTES.map(
    (r) =>
      `  <url>\n    <loc>${escapeXml(baseUrl + r.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
  );

  try {
    if (mongoose.connection.readyState === 0 && process.env.MONGO_URI) {
      assertSafeDatabaseForLocal(process.env.MONGO_URI);
      await mongoose.connect(process.env.MONGO_URI);
    }
    if (mongoose.connection.readyState === 1) {
      const products = await Product.find(
        { slug: { $exists: true, $ne: '' } },
        'slug updatedAt'
      ).lean();

      for (const p of products) {
        const lastmod = p.updatedAt
          ? new Date(p.updatedAt).toISOString().slice(0, 10)
          : today;
        entries.push(
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/collection/${encodeURIComponent(p.slug)}`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
        );
      }
    }
  } catch (err) {
    console.error('Dynamic sitemap DB error:', err.message);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(xml);
}
