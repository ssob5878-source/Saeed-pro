const CACHE_NAME = 'saeed-pro-pwa-v3';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json?v=2',
  './icon-192-v2.png',
  './icon-512-v2.png',
  './icon-maskable-512-v2.png',
  './apple-touch-icon-v2.png',
  './brand-overlay-v3.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('saeed-pro-pwa-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.cache === 'no-store') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      return response;
    }))
  );
});

self.addEventListener('notificationclick', event => {
 if (!['sp-health','sp-test'].includes(event.notification.tag)) return;
 event.notification.close();
 event.waitUntil(self.clients.openWindow(new URL('./#monitor',self.registration.scope).href));
});
