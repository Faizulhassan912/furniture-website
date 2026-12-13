import dns from 'dns';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { parseMongoTarget } from '../api/_utils/dbGuard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');

const IS_DRY_RUN = process.argv.includes('--dry-run');
const COLLECTIONS_TO_CLONE = ['products', 'categories', 'contents', 'reviews', 'users'];
const EXCLUDED_COLLECTIONS = ['messages', 'orders'];

// Apply Windows Atlas SRV DNS workaround locally
if (!process.env.VERCEL) {
  try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
  } catch {
    // Fail-safe: fall back to system DNS
  }
}

// Always read live source MONGO_URI from .env (ignoring .env.local so _dev isn't treated as source)
if (fs.existsSync(ENV_PATH)) {
  dotenv.config({ path: ENV_PATH, override: true, quiet: true });
}

function askConfirmation(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function run() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('Error: MONGO_URI is missing in .env.');
    process.exitCode = 1;
    return;
  }

  let sourceInfo;
  try {
    sourceInfo = parseMongoTarget(mongoUri);
  } catch (err) {
    console.error('Error parsing MONGO_URI:', err.message);
    process.exitCode = 1;
    return;
  }

  const sourceDbName = sourceInfo.dbName;
  if (sourceDbName.endsWith('_dev')) {
    console.error(
      `Refusing to run: source database "${sourceDbName}" in .env already ends with "_dev".`
    );
    process.exitCode = 1;
    return;
  }

  const targetDbName = `${sourceDbName}_dev`;
  if (targetDbName === sourceDbName || !targetDbName.endsWith('_dev')) {
    console.error(
      `Refusing to run: invalid target database "${targetDbName}". Target must differ from source and end with "_dev".`
    );
    process.exitCode = 1;
    return;
  }

  if (!IS_DRY_RUN && !process.stdin.isTTY) {
    console.error(
      'Error: Interactive terminal (TTY) required for confirmation. Run in a normal PowerShell window or pass --dry-run.'
    );
    process.exitCode = 1;
    return;
  }

  console.log('\n============================================================');
  console.log(`Cluster Host          : ${sourceInfo.host}`);
  console.log(`Source DB (read-only) : ${sourceDbName}`);
  console.log(`Target DB (write)     : ${targetDbName}`);
  console.log(`Collections to copy   : ${COLLECTIONS_TO_CLONE.join(', ')}`);
  console.log(`Excluded (not copied) : ${EXCLUDED_COLLECTIONS.join(', ')}`);
  console.log('============================================================');

  if (IS_DRY_RUN) {
    console.log('[DRY-RUN MODE] Counting documents only. No writes will occur.');
  }

  try {
    await mongoose.connect(mongoUri);
    const client = mongoose.connection.getClient();
    const srcDb = client.db(sourceDbName);
    const dstDb = client.db(targetDbName);

    const counts = {};
    console.log('\nSource document counts:');
    for (const colName of COLLECTIONS_TO_CLONE) {
      const count = await srcDb.collection(colName).countDocuments();
      counts[colName] = count;
      console.log(`  - ${colName}: ${count}`);
    }

    if (IS_DRY_RUN) {
      console.log('\n[DRY-RUN COMPLETE] Source and target databases were not modified.');
      return;
    }

    const answer = (
      await askConfirmation(
        `\nThis will replace data in "${targetDbName}" (leaving "${sourceDbName}" untouched).\nType CLONE to proceed: `
      )
    ).trim();

    if (answer !== 'CLONE') {
      console.log('Confirmation did not match CLONE. Aborted without writing anything.');
      return;
    }

    console.log(`\nCloning into "${targetDbName}"...`);
    for (const colName of COLLECTIONS_TO_CLONE) {
      const docs = await srcDb.collection(colName).find({}).toArray();
      await dstDb.collection(colName).deleteMany({});
      if (docs.length > 0) {
        await dstDb.collection(colName).insertMany(docs, { ordered: false });
      }
      console.log(`  - ${colName}: copied ${docs.length} document(s)`);
    }

    console.log(`\nClone complete! "${targetDbName}" is ready for local development.`);
  } catch (err) {
    console.error('Clone failed:', err.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

run();
