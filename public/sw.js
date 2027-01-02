const CACHE_NAME = 'rice-bharat-pwa-v2';
const STATIC_ASSETS = [
  '/',
  '/app',
  '/manifest.json',
  '/data/india-states.geojson',
  '/icon-192.png',
  '/icon-512.png',
  '/images/hero-field.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for heavy static geographic boundaries & icons
  if (url.pathname.startsWith('/data/') || url.pathname.startsWith('/images/') || url.pathname === '/manifest.json') {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first with offline cache fallback for pages & read APIs (Mandi, Weather, MCP, Ops)
  if (
    request.mode === 'navigate' ||
    url.pathname.startsWith('/api/india-mandi') ||
    url.pathname.startsWith('/api/india-weather') ||
    url.pathname.startsWith('/api/operations/execute') ||
    url.pathname.startsWith('/api/rice-mcp')
  ) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
  }
});
