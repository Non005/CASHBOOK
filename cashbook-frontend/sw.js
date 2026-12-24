/**
 * ========================================================================
 * YOGI MANAGEMENT SYSTEM — Service Worker (PWA) 
 * File: sw.js (Optimized for Network-First & Cache Management)
 * ========================================================================
 */

const CACHE_NAME = "yogi-app-v4";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/config.js",
  "./js/api.js",
  "./js/auth.js",
  "./js/dashboard.js",
  "./js/leaders.js",
  "./js/yogi.js",
  "./js/yogi-summary.js",
  "./js/cashbook.js",
  "./js/app.js"
];

// Install Event: Cache Static Shell Assets
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event: Clean up Old Caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: Network-first for API and HTML, Cache-first for Static Assets
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);

  // ပြင်ပ CDN ဖိုင်များ (FontAwesome, Tailwind, Google Fonts) ကို Service Worker က ကြားမဖြတ်စေရန်
  if (url.origin !== self.location.origin) {
    return;
  }

  // Skip API requests from caching (Workers API)
  if (url.searchParams.has("action") || url.pathname === "/api" || url.pathname.startsWith("/api/")) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      const fetchPromise = fetch(event.request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseToCache));
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
