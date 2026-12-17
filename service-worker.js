// Bump CACHE when you change any file in ASSETS, so phones pick up the update.
const CACHE = 'livestock-v1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './css/styles.css',
  './js/app.js', './js/store.js', './js/logic.js', './js/ui.js', './js/i18n.js', './js/voice.js',
  './js/views/dashboard.js', './js/views/animals.js', './js/views/health.js', './js/views/feeding.js',
  './js/views/milk.js', './js/views/breeding.js', './js/views/finance.js', './js/views/schemes.js',
  './js/views/market.js', './js/views/community.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(event.request, copy));
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
