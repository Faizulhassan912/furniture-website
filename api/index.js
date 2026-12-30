import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import mongoose from 'mongoose';
import {
  loadLocalEnv,
  assertSafeDatabaseForLocal,
} from './_utils/dbGuard.js';

// Load .env.local first (then .env) locally; Vercel/Heroku use platform env variables
loadLocalEnv();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');
const IS_PROD = process.env.NODE_ENV === 'production';

// 1. Initialize the Express application
const app = express();

// Hide framework signature
app.disable('x-powered-by');

// Gzip/Brotli response compression for HTML, CSS, JS, and JSON API responses
app.use(compression());

// Trust single reverse-proxy hop (Vercel / Heroku router) so req.ip & rate-limiting use real client IP
app.set('trust proxy', 1);

// Canonical 301 redirect in production: http -> https, www -> apex, *.herokuapp.com -> SITE_URL
let canonicalOrigin = '';
let canonicalHost = '';
const rawSiteUrl = process.env.SITE_URL || process.env.VITE_SITE_URL || '';
if (IS_PROD && rawSiteUrl) {
  try {
    const parsedSite = new URL(rawSiteUrl);
    canonicalOrigin = parsedSite.origin;
    canonicalHost = parsedSite.host.toLowerCase();
  } catch {
    // Ignore invalid SITE_URL format
  }
}

if (IS_PROD && canonicalOrigin && canonicalHost) {
  app.use((req, res, next) => {
    if (req.path === '/api/health' || (req.method !== 'GET' && req.method !== 'HEAD')) {
      return next();
    }
    const proto = (req.headers['x-forwarded-proto'] || req.protocol || '').toLowerCase();
    const host = (req.headers.host || '').toLowerCase();
    if (proto === 'http' || (host && host !== canonicalHost)) {
      return res.redirect(301, `${canonicalOrigin}${req.originalUrl}`);
    }
    return next();
  });
}

// Security headers (previously only in vercel.json)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// 2. Add Middleware
const allowedOrigins = [process.env.SITE_URL, process.env.VITE_SITE_URL]
  .filter(Boolean)
  .map((u) => u.replace(/\/+$/, ''));

app.use(
  cors(
    IS_PROD && allowedOrigins.length > 0
      ? {
          origin: (origin, callback) => {
            // Allow same-origin / server-to-server requests with no Origin header
            if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
              return callback(null, true);
            }
            return callback(null, false);
          },
        }
      : undefined
  )
);
app.use(express.json());

// Database connection middleware for Serverless & Express
app.use(async (req, res, next) => {
  if (!req.path.startsWith('/api')) return next();
  if (mongoose.connection.readyState === 0) {
    try {
      const target = assertSafeDatabaseForLocal(process.env.MONGO_URI);
      await mongoose.connect(process.env.MONGO_URI);
      console.log(`Connected to MongoDB database: ${target.dbName} (host: ${target.host})`);
    } catch (err) {
      console.error('Database connection error:', err.message);
      return res.status(500).json({
        message: 'Database connection failed',
        ...(IS_PROD ? {} : { error: err.message }),
      });
    }
  }
  next();
});

import authRoutes from './_routes/authRoutes.js';
import productRoutes from './_routes/productRoutes.js';
import messageRoutes from './_routes/messageRoutes.js';
import orderRoutes from './_routes/orderRoutes.js';
import categoryRoutes from './_routes/categoryRoutes.js';
import reviewRoutes from './_routes/reviewRoutes.js';
import contentRoutes from './_routes/contentRoutes.js';
import uploadRoutes from './_routes/uploadRoutes.js';
import aiRoutes from './_routes/aiRoutes.js';
import Product from './_models/Product.js';

// Setup routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.get('/api/test', (req, res) => {
  res.json({
    message: 'Hello from HappyBunk Kids Furniture API!',
    status: 'success',
  });
});

// Return JSON 404 for unknown /api routes instead of falling through to SPA HTML
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Dynamic XML sitemap (static public pages + all MongoDB product pages)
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

app.get('/sitemap.xml', async (req, res) => {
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
});

// Serve built Vite frontend (dist/) when running as a single-dyno server (Heroku / local production)
if (fs.existsSync(DIST_DIR)) {
  app.use(
    '/assets',
    express.static(path.join(DIST_DIR, 'assets'), {
      maxAge: '1y',
      immutable: true,
    })
  );
  app.use(
    '/images',
    express.static(path.join(DIST_DIR, 'images'), {
      maxAge: '30d',
    })
  );
  app.use(
    express.static(DIST_DIR, {
      maxAge: '1h',
      index: false,
    })
  );

  // Express 5 compatible SPA fallback (no bare '*' path)
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      return next();
    }
    if (!fs.existsSync(INDEX_HTML)) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(INDEX_HTML);
  });
}

// Error handling middleware (never leak stack traces in production)
app.use((err, req, res, _next) => {
  console.error('Express Error:', err.message);
  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    message: IS_PROD && status >= 500 ? 'Internal Server Error' : err.message || 'Internal Server Error',
  });
});

// Only listen on port if NOT running on Vercel (Vercel manages HTTP serverless invocations)
if (!process.env.VERCEL) {
  let startupDb;
  try {
    startupDb = assertSafeDatabaseForLocal(process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected to MongoDB database: ${startupDb.dbName} (host: ${startupDb.host})`);
  } catch (err) {
    console.error('Startup blocked:', err.message);
    process.exit(1);
  }

  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} (DB: ${startupDb.dbName})`);
  });

  // Graceful shutdown for Heroku dyno cycling
  const shutdown = () => {
    server.close(async () => {
      await mongoose.connection.close().catch(() => {});
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

export default app;
