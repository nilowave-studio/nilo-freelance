/* Rebuilds sw.js from what index.html actually loads. Run after adding or
   removing an asset, then commit: a stale FILES list is what makes addAll
   reject and the service worker never install.
   The cache name keeps the app version; bump it with every release. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, normalize } from 'node:path';

const html = readFileSync('index.html', 'utf8');
const cache = (readFileSync('sw.js', 'utf8').match(/const CACHE = '([^']+)';/) || [null, 'app-v0'])[1];
const files = ['./', 'index.html', 'manifest.webmanifest'];

for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const url = m[1];
  if (/^(https?:|#|mailto:|data:)/.test(url)) continue;
  const path = url.split('?')[0].split('#')[0];
  if (/\.(js|css|webmanifest|png|svg|webp|jpg|ico)$/.test(path)) files.push(path);
}
const manifest = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
for (const icon of manifest.icons || []) files.push(icon.src);
for (const css of readdirSync('css').filter((f) => f.endsWith('.css'))) {
  const text = readFileSync(join('css', css), 'utf8');
  for (const m of text.matchAll(/url\(["']?([^"')]+\.(?:woff2|png|webp|svg|jpg))/g)) files.push(normalize(join('css', m[1])));
}
/* interface sounds are loaded by name from js/sound.js: cache them, or the first
   tap after going offline plays nothing. */
for (const js of readdirSync('js').filter((f) => f.endsWith('.js'))) {
  const text = readFileSync(join('js', js), 'utf8');
  for (const m of text.matchAll(/['"](ui-[a-z-]+\.wav)['"]/g)) files.push('sounds/' + m[1]);
}

/* images the JS points at (the vault seal, for one) must be cached too, or the
   mark is a broken box offline. */
for (const js of readdirSync('js').filter((f) => f.endsWith('.js'))) {
  const text = readFileSync(join('js', js), 'utf8');
  for (const m of text.matchAll(/['"](img\/[^'"]+\.(?:webp|png|svg|jpg))['"]/g)) files.push(m[1]);
}

const seen = new Set();
const keep = [];
for (const file of files) {
  if (seen.has(file)) continue;
  seen.add(file);
  if (existsSync(file)) keep.push(file);
  else console.warn(`skipped, not on disk: ${file}`);
}

writeFileSync('sw.js', `/* Offline cache: app shell only. No data ever leaves the device. */
const CACHE = '${cache}';
const FILES = [${keep.map((f) => `'${f}'`).join(', ')}];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(FILES.map(u => c.add(u).catch(() => {}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request)
      .then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
`);
console.log(`sw.js: ${cache}, ${keep.length} files`);
