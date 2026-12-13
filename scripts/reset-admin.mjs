import crypto from 'crypto';
import dns from 'dns';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../api/_models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const BACKUPS_DIR = path.join(ROOT_DIR, 'backups');

const IS_DRY_RUN = process.argv.includes('--dry-run');
const SHOW_INPUT = process.argv.includes('--show-input');
const MAX_PASSWORD_ATTEMPTS = 3;

// Excludes ambiguous look-alike characters (0, O, o, 1, l, I)
const PASSWORD_CHARSET =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*-_+=';

// Fix querySrv ECONNREFUSED on Windows / ISP DNS blocking for local runs only
if (!process.env.VERCEL) {
  try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
  } catch {
    // Fail-safe: continue with system DNS if custom DNS cannot be set
  }
}

dotenv.config({ path: ENV_PATH });

function parseMongoTarget(uri) {
  try {
    const parsed = new URL(uri);
    return {
      host: parsed.host || 'unknown-host',
      database: parsed.pathname.replace(/^\//, '') || '(default)',
      isAtlas: parsed.host.includes('mongodb.net') || parsed.protocol === 'mongodb+srv:',
    };
  } catch {
    return {
      host: 'unknown-host',
      database: 'unknown-db',
      isAtlas: false,
    };
  }
}

function generateRandomPassword(length = 20) {
  const maxByte = 256 - (256 % PASSWORD_CHARSET.length);
  let result = '';
  while (result.length < length) {
    const buf = crypto.randomBytes(length * 2);
    for (let i = 0; i < buf.length && result.length < length; i += 1) {
      if (buf[i] < maxByte) {
        result += PASSWORD_CHARSET[buf[i] % PASSWORD_CHARSET.length];
      }
    }
  }
  return result;
}

function askLine(questionText) {
  return new Promise((resolve, reject) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const onSigint = () => {
      rl.close();
      process.stdout.write('\nAborted by user.\n');
      reject(new Error('USER_ABORTED'));
    };

    rl.once('SIGINT', onSigint);
    rl.question(questionText, (answer) => {
      rl.removeListener('SIGINT', onSigint);
      rl.close();
      resolve(answer);
    });
  });
}

function stripAnsiSequences(text) {
  // Remove CSI escape sequences (arrow keys, bracketed paste wrappers, etc.)
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 27) {
      if (text[i + 1] === '[') {
        let j = i + 2;
        while (j < text.length && !/[A-Za-z~]/.test(text[j])) {
          j += 1;
        }
        i = j;
      }
      continue;
    }
    out += text[i];
  }
  return out;
}

function askMaskedPassword(promptText, showPlain = false) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    const chars = [];
    const wasRaw = Boolean(stdin.isRaw);

    stdout.write(promptText);
    stdin.setEncoding('utf8');
    if (typeof stdin.setRawMode === 'function') {
      stdin.setRawMode(true);
    }
    stdin.resume();

    const cleanup = () => {
      stdin.removeListener('data', onData);
      if (typeof stdin.setRawMode === 'function') {
        stdin.setRawMode(wasRaw);
      }
      stdin.pause();
    };

    const onData = (chunk) => {
      const cleaned = stripAnsiSequences(chunk);
      for (const ch of cleaned) {
        const code = ch.charCodeAt(0);

        // Ctrl+C
        if (code === 3) {
          cleanup();
          stdout.write('\nAborted by user.\n');
          reject(new Error('USER_ABORTED'));
          return;
        }

        // Enter (\r or \n)
        if (ch === '\r' || ch === '\n') {
          cleanup();
          stdout.write('\n');
          resolve(chars.join(''));
          return;
        }

        // Backspace (\x08) or Delete (\x7f)
        if (code === 8 || code === 127) {
          if (chars.length > 0) {
            chars.pop();
            stdout.write('\b \b');
          }
          continue;
        }

        // Ignore remaining non-printable control characters
        if (code < 32) {
          continue;
        }

        chars.push(ch);
        stdout.write(showPlain ? ch : '*');
      }
    };

    stdin.on('data', onData);
  });
}

async function selectAdminAccount(users) {
  console.log('\nAdmin accounts found:');
  users.forEach((u, idx) => {
    console.log(`  ${idx + 1}) username: ${u.username} | role: ${u.role || 'none'}`);
  });

  if (users.length === 1) {
    console.log(`\nSelected account: ${users[0].username}`);
    return users[0];
  }

  while (true) {
    const raw = (await askLine(`\nSelect account by number (1-${users.length}): `)).trim();
    const num = Number.parseInt(raw, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= users.length && String(num) === raw) {
      const chosen = users[num - 1];
      console.log(`Selected account: ${chosen.username}`);
      return chosen;
    }
    console.log(`Please enter a number between 1 and ${users.length}.`);
  }
}

async function resolveNewPassword() {
  for (let attempt = 1; attempt <= MAX_PASSWORD_ATTEMPTS; attempt += 1) {
    const first = await askMaskedPassword(
      '\nNew password (min 12 chars, press Enter to auto-generate): ',
      SHOW_INPUT
    );

    if (first.length === 0) {
      const generated = generateRandomPassword(20);
      console.log('\n[ONE-TIME GENERATED PASSWORD]');
      console.log(`  ${generated}`);
      console.log(
        'Copy this password into a password manager BEFORE you confirm with RESET.'
      );
      return { value: generated, generated: true };
    }

    console.log(`${first.length} character${first.length === 1 ? '' : 's'} entered`);

    if (first.length < 12) {
      console.log(
        `Password is too short (${first.length} characters; minimum is 12). Attempt ${attempt} of ${MAX_PASSWORD_ATTEMPTS}.`
      );
      continue;
    }

    const confirm = await askMaskedPassword('Confirm new password: ', SHOW_INPUT);
    console.log(`${confirm.length} character${confirm.length === 1 ? '' : 's'} entered`);

    if (first !== confirm) {
      console.log(
        `Passwords do not match. Attempt ${attempt} of ${MAX_PASSWORD_ATTEMPTS}.`
      );
      continue;
    }

    return { value: first, generated: false };
  }

  return null;
}

function saveUserBackup(userDoc) {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true, mode: 0o700 });
  const safeTimestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(BACKUPS_DIR, `admin-backup-${safeTimestamp}.json`);
  fs.writeFileSync(backupPath, `${JSON.stringify(userDoc, null, 2)}\n`, { mode: 0o600 });
  try {
    fs.chmodSync(backupPath, 0o600);
  } catch {
    // Windows ACLs ignore POSIX chmod bits cleanly
  }
  return backupPath;
}

function printDatabaseBanner(target) {
  console.log('\n============================================================');
  console.log(`Target Host     : ${target.host}`);
  console.log(`Target Database : ${target.database}`);
  console.log('WARNING         : This script targets your MongoDB database');
  if (target.isAtlas) {
    console.log('                  (live Atlas cluster used by the website).');
  } else {
    console.log('                  configured in .env.');
  }
  console.log('============================================================');
}

async function run() {
  if (!process.stdin.isTTY) {
    console.error(
      'Error: Interactive terminal (TTY) not detected. Please run this script in a normal Windows PowerShell window.'
    );
    process.exitCode = 1;
    return;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('Error: MONGO_URI is missing in the project .env file.');
    process.exitCode = 1;
    return;
  }

  const target = parseMongoTarget(mongoUri);
  printDatabaseBanner(target);
  if (IS_DRY_RUN) {
    console.log('[DRY-RUN MODE] No backup file or database changes will be written.');
  }
  if (SHOW_INPUT) {
    console.log('[SHOW-INPUT MODE] Password characters will be shown in plain text.');
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    const users = await User.find({}).select('_id username role').lean();
    if (users.length === 0) {
      console.log('No admin accounts found in the users collection. Nothing to update.');
      return;
    }

    const selectedSummary = await selectAdminAccount(users);
    const selectedUser = await User.findById(selectedSummary._id);
    if (!selectedUser) {
      console.error('Selected user could not be loaded.');
      process.exitCode = 1;
      return;
    }

    const passwordChoice = await resolveNewPassword();
    if (!passwordChoice) {
      console.log(
        `\nFailed after ${MAX_PASSWORD_ATTEMPTS} attempts. Exiting without modifying the database.`
      );
      process.exitCode = 1;
      return;
    }

    console.log('\n--- Planned Update Summary ---');
    console.log(`Target Host     : ${target.host}`);
    console.log(`Target Database : ${target.database}`);
    console.log(`Selected account: ${selectedUser.username}`);
    console.log('Fields to modify: password');
    console.log('Only the password will change. Username and passcode stay the same.');
    console.log('WARNING         : Proceeding updates the live database above.');

    if (IS_DRY_RUN) {
      console.log('\n[DRY-RUN COMPLETE] No database changes were made.');
      return;
    }

    const backupDoc = await User.findById(selectedUser._id).lean();
    const backupPath = saveUserBackup(backupDoc);
    console.log(`\nBackup saved to: ${backupPath}`);

    const confirmation = (
      await askLine('\nType RESET to apply this password change (anything else cancels): ')
    ).trim();

    if (confirmation !== 'RESET') {
      console.log('Confirmation did not match RESET. Database was NOT modified.');
      return;
    }

    // Set only plain password so User.js pre('save') hashes it once (bcryptjs cost 10)
    // and leaves username + gatekeeperPasscode completely untouched.
    selectedUser.password = passwordChoice.value;
    try {
      await selectedUser.save();
    } catch (saveErr) {
      if (saveErr.name === 'ValidationError' && saveErr.errors) {
        const details = Object.values(saveErr.errors)
          .map((e) => e.message)
          .join('; ');
        console.error(`Validation failed: ${details}`);
      } else {
        console.error(`Could not save updated user: ${saveErr.message}`);
      }
      process.exitCode = 1;
      return;
    }

    // Read the user back fresh and verify password via model matchPassword
    const verifiedUser = await User.findById(selectedUser._id);
    const passwordMatches = Boolean(
      verifiedUser && (await verifiedUser.matchPassword(passwordChoice.value))
    );

    console.log('\n--- Recovery Complete ---');
    console.log(`Username              : ${verifiedUser ? verifiedUser.username : selectedUser.username} (unchanged)`);
    console.log('Passcode              : passcode unchanged');
    console.log(`Password verification : ${passwordMatches ? 'OK' : 'FAILED'}`);
    console.log(`Backup location       : ${backupPath}`);

    if (!passwordMatches) {
      process.exitCode = 1;
    }
  } catch (err) {
    if (err.message === 'USER_ABORTED') {
      process.exitCode = 130;
    } else {
      console.error('Recovery failed:', err.message);
      process.exitCode = 1;
    }
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

run();
