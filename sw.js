/* Network first, so edits always show; the last good copy is kept so the
   installed app still opens its home screen when this Mac's server is off. */
const CACHE = "home-shell-v2";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    // Skip the browser's HTTP cache too (GitHub Pages sends max-age=600), so a fresh
    // publish shows on the next load instead of up to ten minutes later.
    (e.request.mode === "navigate" ? fetch(e.request) : fetch(e.request, { cache: "no-cache" }))
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
