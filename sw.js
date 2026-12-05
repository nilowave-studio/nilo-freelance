/* Offline cache: app shell only. No data ever leaves the device. */
const CACHE = 'nilo-freelance-v9.9.10';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/theme.css', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js', 'js/bundle.min.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.svg', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'fonts/cairo-arabic-400-normal.woff2', 'fonts/cairo-arabic-600-normal.woff2', 'fonts/cairo-arabic-700-normal.woff2',
  'fonts/cairo-latin-400-normal.woff2', 'fonts/cairo-latin-600-normal.woff2', 'fonts/cairo-latin-700-normal.woff2', 'fonts/cairo-latin-ext-400-normal.woff2', 'fonts/cairo-latin-ext-600-normal.woff2', 'fonts/cairo-latin-ext-700-normal.woff2', 'fonts/noto-sans-devanagari-devanagari-400-normal.woff2', 'fonts/noto-sans-devanagari-devanagari-700-normal.woff2',
  'fonts/cormorant-garamond-latin-500-normal.woff2', 'fonts/cormorant-garamond-latin-ext-500-normal.woff2', 'fonts/cormorant-garamond-latin-500-italic.woff2', 'fonts/cormorant-garamond-latin-ext-500-italic.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
