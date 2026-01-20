// /public/sw.js

const CACHE_NAME = 'meettrans-cache-v1';

// Optional: List of assets to precache (comment out if you don't need offline support)
// const PRECACHE_ASSETS = [
//   '/download/pluxee/index.html',
//   '/download/pluxee/style.css',
//   '/download/pluxee/icon-192x192.png',
// ];

// Install event
self.addEventListener('install', event => {
  console.log('✅ Service Worker installing...');
  event.waitUntil(
    (async () => {
      // Uncomment if you want to precache files
      // const cache = await caches.open(CACHE_NAME);
      // await cache.addAll(PRECACHE_ASSETS);
    })()
  );
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', event => {
  console.log('✅ Service Worker activated');
  event.waitUntil(
    (async () => {
      // Clean old caches
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );
    })()
  );
  self.clients.claim();
});


               self.addEventListener("fetch", event => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match("/offline.html"))
  );
});

     
