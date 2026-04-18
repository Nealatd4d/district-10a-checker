const CACHE_NAME = 'district-10a-v4';
const ASSETS = [
  './',
  './index.html',
  './polygon.js',
  './district_addresses.js',
  './icon-192.png',
  './icon-512.png',
  './manifest.json'
];

// Install: cache all core assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: serve from cache first, fall back to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Cache Google Fonts on first load so they're available offline
        if (response.ok && event.request.url.includes('fonts.g')) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => {
        // If offline and not cached, return a simple offline message
        if (event.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
