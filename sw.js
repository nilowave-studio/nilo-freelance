/* Offline cache: app shell only. No data ever leaves the device. */
const CACHE = 'nilo-freelance-v9.10.0+f42b2c0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/apple-touch-icon.png', 'css/app.css', 'css/theme.css', 'js/bundle.min.js', 'js/pdfdoc.js', 'js/pdf-assets.js', 'js/vendor-jspdf.js', 'js/boot.js', 'js/fx-coins.js', 'js/langs.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'fonts/cairo-latin-ext-400-normal.woff2', 'fonts/cairo-latin-ext-600-normal.woff2', 'fonts/cairo-latin-ext-700-normal.woff2', 'fonts/noto-sans-devanagari-devanagari-400-normal.woff2', 'fonts/noto-sans-devanagari-devanagari-700-normal.woff2', 'fonts/cairo-arabic-400-normal.woff2', 'fonts/cairo-arabic-600-normal.woff2', 'fonts/cairo-arabic-700-normal.woff2', 'fonts/cairo-latin-400-normal.woff2', 'fonts/cairo-latin-600-normal.woff2', 'fonts/cairo-latin-700-normal.woff2', 'img/grain.png', 'fonts/cormorant-garamond-latin-500-normal.woff2', 'fonts/cormorant-garamond-latin-ext-500-normal.woff2', 'fonts/cormorant-garamond-latin-500-italic.woff2', 'fonts/cormorant-garamond-latin-ext-500-italic.woff2', 'sounds/ui-success.wav', 'sounds/ui-error.wav', 'sounds/ui-open.wav', 'sounds/ui-close.wav', 'img/seal-icon.webp', 'img/seal-mark.webp'];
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
