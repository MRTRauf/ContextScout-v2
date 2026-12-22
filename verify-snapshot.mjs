import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const base = path.join('public', 'snapshots', 'v2');
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const manifestBytes = readFileSync(path.join(base, 'manifest.json'));
const staticSrc = readFileSync(path.join('src', 'staticSnapshot.ts'), 'utf8');
const pinned = staticSrc.match(/MANIFEST_SHA256 = '([a-f0-9]{64})'/)?.[1];
if (!pinned || sha256(manifestBytes) !== pinned) {
  throw new Error('ContextScout v2.0 snapshot manifest SHA-256 mismatch.');
}

const manifest = JSON.parse(manifestBytes.toString('utf8'));
for (const name of ['workspace.json', 'evidence.json']) {
  const raw = readFileSync(path.join(base, name));
  const expected = manifest.files[name];
  if (raw.length !== expected.bytes || sha256(raw) !== expected.sha256) {
    throw new Error(`${name} byte length or SHA-256 digest mismatch.`);
  }
  console.log(`${name}: ${raw.length} bytes, verified SHA-256 ${expected.sha256}`);
}
console.log(`manifest.json: ${manifestBytes.length} bytes, verified SHA-256 ${pinned}`);
console.log('ContextScout v2.0 static snapshot integrity verified.');
