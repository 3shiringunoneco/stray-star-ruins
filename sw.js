const CACHE_NAME = 'mayoiboshi-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './data.js',
  './game.js',
  './battle.js',
  './ui.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
