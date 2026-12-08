const CACHE = 'af-invoice-v1';
const FILES = [
  './', 'index.html', 'manifest.json',
  'assets/style.css', 'assets/fontawesome.min.css', 'assets/html2pdf.bundle.min.js',
  'assets/inter-400.woff2', 'assets/inter-500.woff2', 'assets/inter-600.woff2',
  'assets/inter-700.woff2', 'assets/inter-800.woff2', 'assets/inter-900.woff2',
  'assets/fa-solid-900.woff2', 'assets/fa-regular-400.woff2', 'assets/fa-brands-400.woff2',
  'images/icon-192.png', 'images/icon-512.png',
  'images/favicon-invoice.webp', 'images/stempel-invoice.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(FILES.map((file) => cache.add(file))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          if (response.ok) caches.open(CACHE).then((cache) => cache.put('index.html', copy));
          return response;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      const copy = response.clone();
      if (response.ok) caches.open(CACHE).then((cache) => cache.put(request, copy));
      return response;
    }))
  );
});
