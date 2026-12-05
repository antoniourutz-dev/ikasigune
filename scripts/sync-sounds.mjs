#!/usr/bin/env node
/**
 * Copies the MusikaLab sample banks listed in scripts/sounds-manifest.txt from their
 * public origins (GitHub Pages) into the EU Supabase Storage bucket the app serves
 * them from, keeping the same "<host>/<path>" layout that soundMirror.ts expects.
 *
 * Usage (normally via the "Sync sounds" GitHub Actions workflow):
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \
 *   node scripts/sync-sounds.mjs [--force]
 *
 * Files already in the bucket are skipped unless --force is given.
 */
import { readFileSync } from 'node:fs';

const BUCKET = process.env.SOUNDS_BUCKET ?? 'ikasigune-sounds';
const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FORCE = process.argv.includes('--force');
const CONCURRENCY = 8;

if (!SUPABASE_URL || !KEY) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
  process.exit(1);
}

const manifest = readFileSync(new URL('./sounds-manifest.txt', import.meta.url), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter(Boolean);

const CONTENT_TYPES = {
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  js: 'application/javascript',
  json: 'application/json',
  sfz: 'text/plain',
};

function encodePath(p) {
  return p.split('/').map(encodeURIComponent).join('/');
}

async function exists(objectPath) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodePath(objectPath)}`, {
    method: 'HEAD',
  });
  return res.ok;
}

async function copy(objectPath) {
  if (!FORCE && (await exists(objectPath))) return 'skipped';
  const source = `https://${encodePath(objectPath)}`;
  const src = await fetch(source);
  if (!src.ok) throw new Error(`GET ${source} -> ${src.status}`);
  const body = Buffer.from(await src.arrayBuffer());
  const ext = objectPath.split('.').pop().toLowerCase();
  const up = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodePath(objectPath)}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${KEY}`,
      apikey: KEY,
      'content-type': CONTENT_TYPES[ext] ?? 'application/octet-stream',
      'cache-control': 'public, max-age=31536000, immutable',
      'x-upsert': 'true',
    },
    body,
  });
  if (!up.ok) throw new Error(`upload ${objectPath} -> ${up.status} ${await up.text()}`);
  return 'uploaded';
}

const counts = { uploaded: 0, skipped: 0, failed: 0 };
let next = 0;
async function worker() {
  while (next < manifest.length) {
    const item = manifest[next++];
    try {
      counts[await copy(item)]++;
    } catch (err) {
      counts.failed++;
      console.error(String(err));
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`Sounds sync: ${JSON.stringify(counts)} of ${manifest.length}`);
if (counts.failed > 0) process.exit(1);
