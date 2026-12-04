/* Offline cache: app shell only. No data ever leaves the device. */
const CACHE = 'nilo-freelance-v9.9.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/theme.css', 'js/data.js', 'js/core.js', 'js/i18n.js', 'js/lang-ar.js', 'js/lang-en.js', 'js/lang-fr.js', 'js/lang-es.js', 'js/lang-de.js', 'js/lang-tr.js', 'js/lang-hi.js', 'js/lang-ur.js', 'js/lang-pt.js', 'js/lang-it.js', 'js/lang-ru.js', 'js/lang-zh.js', 'js/templates.js', 'js/store.js', 'js/sample.js', 'js/app.js', 'js/app2.js', 'js/app3.js', 'js/vendor-qrcode.js', 'js/library.js', 'js/app4.js', 'js/app5.js', 'js/app6.js', 'js/app7.js', 'js/app8.js', 'js/app9.js', 'js/app10.js', 'js/app11.js', 'js/app12.js', 'js/app13.js', 'js/app14.js', 'js/app15.js', 'js/home.js', 'js/main.js',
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
