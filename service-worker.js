const CACHE_NAME = "rota-global-shell-v24";
const APP_SHELL = [
  "/",
  "/index.html",
  "/familias.html",
  "/assets/rota-global-reference.css?v=3",
  "/assets/rota-global-screen-layouts.css?v=10",
  "/assets/rota-global-screen-layouts.js?v=4",
  "/assets/rota-global-live-modules.js?v=8",
  "/assets/rota-global-country-dossier.js?v=2",
  "/assets/rota-global-onboarding.js?v=2",
  "/assets/rota-global-benefits.js?v=1",
  "/assets/rota-global-job-tracker.js?v=1",
  "/assets/rota-global-family-roster.js?v=2",
  "/assets/rota-global-notification-preferences.js?v=1",
  "/assets/rota-global-icon.svg",
  "/manifest.webmanifest"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/auth/") || url.pathname.startsWith("/rest/") || url.pathname.startsWith("/storage/")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (url.pathname === "/data/immigration-updates.json") {
      try {
        const fresh = await fetch(request, { cache: "no-store" });
        if (fresh.ok) await cache.put(request, fresh.clone());
        return fresh;
      } catch (error) {
        return (await cache.match(request)) || Response.error();
      }
    }
    if (request.mode === "navigate") {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) cache.put(request, fresh.clone());
        return fresh;
      } catch (error) {
        return (await cache.match(request)) || (await cache.match("/index.html")) || Response.error();
      }
    }
    const cached = await cache.match(request);
    const network = fetch(request).then(response => {
      if (response.ok && response.type === "basic") cache.put(request, response.clone());
      return response;
    }).catch(() => null);
    return cached || (await network) || Response.error();
  })());
});
