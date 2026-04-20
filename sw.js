// Minimal offline-first service worker
const CACHE = "mab-quotes-v1";
const CORE = [
  "./",
  "./index.html",
  "./app.css",
  "./manifest.webmanifest",
  "./assets/logo-mab.png",
  "./src/seed.jsx",
  "./src/store.jsx",
  "./src/ui.jsx",
  "./src/views-materials.jsx",
  "./src/views-hh.jsx",
  "./src/views-quote.jsx",
  "./src/views-print.jsx",
  "./src/tweaks.jsx",
  "./src/auth.jsx",
  "./src/app.jsx"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin && !url.hostname.includes("fonts.g")) {
    // Pass through unpkg / babel with network-first; cache what we get
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{});
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }
  // Same-origin: cache-first
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(() => hit))
  );
});
