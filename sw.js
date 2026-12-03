const CACHE = 'code-recreator-v0.8.0';
const FILES = ['./', 'index.html', 'app.js', 'gs1.js', 'gs1-data.js', 'recreate.js', 'style.css', 'manifest.webmanifest', 'vendor/zxing-full.iife.js', 'vendor/zxing_full.wasm', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // network-first so updates show immediately; cache is the offline fallback
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((res) => {
    const u = new URL(e.request.url); if (res.ok && u.origin === location.origin && !u.search) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
