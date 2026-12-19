/* Preflight for a build of this app. It exits non-zero, so the build stops
   before anything is published, when:
   1. the retired github.io host appears in any shipped file. The app lives at
      nilowave.pages.dev; the github.io copy is a mirror, so a share link,
      canonical or sitemap that names it sends people to the mirror.
   2. sw.js lists a path that is not on disk. caches.addAll rejects on a single
      missing file, so the whole service worker never installs and updates stop
      arriving for anyone who has the app installed. */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

// assembled so this file never contains the host it looks for
const BAD_HOST = ['nilowave-studio', 'github', 'io'].join('.');
const SKIP_DIRS = new Set(['.git', 'node_modules']);
const BINARY = new Set(['.mp4', '.pdf', '.woff2', '.woff', '.ttf', '.png', '.jpg', '.jpeg', '.webp', '.ico', '.gif', '.zip']);

let failed = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      // dot-directories (.notes, .github) are never published: the host does not
      // serve them, so a note that names the retired host is not a shipped file.
      if (!SKIP_DIRS.has(name) && !name.startsWith('.')) walk(path);
      continue;
    }
    if (BINARY.has(extname(name).toLowerCase())) continue;
    const text = readFileSync(path, 'utf8');
    if (!text.includes(BAD_HOST)) continue;
    const line = text.split('\n').findIndex((l) => l.includes(BAD_HOST)) + 1;
    console.error(`retired host: ${path}${line > 0 ? `:${line}` : ''}`);
    failed += 1;
  }
}

walk('.');

const sw = readFileSync('sw.js', 'utf8');
const block = (sw.match(/const FILES = \[([\s\S]*?)\];/) || [null, ''])[1];
const listed = [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]);
if (!listed.length) {
  console.error('sw.js: no FILES list found');
  failed += 1;
}
for (const file of listed) {
  if (file === './') continue;
  if (!existsSync(file)) {
    console.error(`sw.js lists ${file}, which is not on disk`);
    failed += 1;
  }
}

if (failed) {
  console.error(`preflight failed: ${failed} problem${failed === 1 ? '' : 's'}`);
  process.exit(1);
}
console.log(`preflight ok: ${listed.length} files precached, no retired host`);
