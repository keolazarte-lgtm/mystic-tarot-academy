// Mystic Tarot Academy - Service Worker
const CACHE_NAME = 'mystic-tarot-v1';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './styles/main.css',
  './scripts/app.js',
  './scripts/courses.js',
  './scripts/tarot.js',
  './scripts/videos.js',
  './scripts/chat.js',
  './scripts/progress.js',
  './data/cards.json',
  './data/courses.json',
  './data/rituals.json',
  './data/books.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // No cachear API (chat con IA necesita red)
  if (url.pathname.startsWith('/api/')) return;

  // No cachear YouTube (los videos cargan directo)
  if (url.hostname.includes('youtube.com') || url.hostname.includes('ytimg.com')) return;

  // Mismo origen: cache-first con revalidación
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then(cached => {
        const fetchPromise = fetch(request).then(res => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          }
          return res;
        }).catch(() => cached);
        return cached || fetchPromise;
      })
    );
  }
});
