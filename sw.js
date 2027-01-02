// Purrfall service worker — offline-first. Cache is isolated to Purrfall:
// activation only ever deletes old purrfall-* caches, never other games'.
const CACHE = "purrfall-v16";
const ASSETS = [
  "./", "./index.html", "./manifest.webmanifest", "./privacy.html",
  "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png",
  "./screenshots/screenshot-1.png", "./screenshots/screenshot-2.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith("purrfall-") && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const isPage = e.request.mode === "navigate" || e.request.url.endsWith("/purrfall/") || e.request.url.endsWith("index.html");
  if (isPage) {
    // Network-first for the game page so fixes land immediately; cache is the offline fallback.
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put("./index.html", copy));
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
