import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import mongoose from 'mongoose';
import { loadLocalEnv, assertSafeDatabaseForLocal } from './_utils/dbGuard.js';

loadLocalEnv();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(path.resolve(__dirname, '..'), 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');
app.use(compression());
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
          origin: (origin, callback) =>
            !origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))
              ? callback(null, true)
              : callback(null, false),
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
import homeRoutes from './_routes/homeRoutes.js';
import { sitemapHandler } from './_routes/sitemapRoute.js';
import { createGlobalApiLimiter } from './_middleware/rateLimiters.js';

// Global rate limit for API endpoints (skip health check)
const apiLimiter = createGlobalApiLimiter();
app.use('/api', (req, res, next) => (req.path === '/health' ? next() : apiLimiter(req, res, next)));

// Setup routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/home-bundle', homeRoutes);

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

app.get('/sitemap.xml', sitemapHandler);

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
