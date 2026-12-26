import dns from 'dns';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

/**
 * Applies Windows Atlas SRV DNS workaround and loads .env.local first, then .env,
 * ONLY when running locally (Vercel relies strictly on its own environment variables).
 */
export function loadLocalEnv() {
  if (process.env.VERCEL || process.env.DYNO) return;

  if (process.env.NODE_ENV !== 'production') {
    try {
      dns.setServers(['8.8.8.8', '8.8.4.4']);
    } catch {
      // Fail-safe: fall back to system DNS
    }
  }

  const envLocalPath = path.join(ROOT_DIR, '.env.local');
  const envPath = path.join(ROOT_DIR, '.env');

  if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath, quiet: true });
  }
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, quiet: true });
  }
}

export function parseMongoTarget(uri) {
  if (!uri || typeof uri !== 'string') {
    throw new Error('MONGO_URI is missing.');
  }

  const parsed = new URL(uri);
  const dbName = parsed.pathname.replace(/^\//, '');
  if (!dbName) {
    throw new Error('MONGO_URI must specify a database name in its path.');
  }

  return {
    host: parsed.host || 'unknown-host',
    dbName,
    isAtlas: parsed.host.includes('mongodb.net') || parsed.protocol === 'mongodb+srv:',
  };
}

/**
 * Prevents accidental writes to a live database during local development or script runs
 * unless ALLOW_LIVE_DB=true is explicitly set.
 */
export function assertSafeDatabaseForLocal(uri, { forceDevOnly = false } = {}) {
  const target = parseMongoTarget(uri);
  const isLocalRuntime = !process.env.VERCEL;
  const shouldEnforce =
    isLocalRuntime && (forceDevOnly || process.env.NODE_ENV !== 'production');

  if (
    shouldEnforce &&
    !target.dbName.endsWith('_dev') &&
    process.env.ALLOW_LIVE_DB !== 'true'
  ) {
    throw new Error(
      `SAFETY GUARD: Refusing to run against non-dev database "${target.dbName}". ` +
        `Point MONGO_URI in .env.local to "${target.dbName}_dev" or set ALLOW_LIVE_DB=true explicitly.`
    );
  }

  return target;
}
