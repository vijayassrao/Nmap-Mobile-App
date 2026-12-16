const version = "atlas-1.0.0";
const assets = [
  "./",
  "index.html",
  "192.png",
  "512.png",
  "app.webmanifest",
  "style.css",
  "radar.svg",
  "pdf-lib.min.js",
  "app.js",
].map((p) => new URL(p, self.registration.scope).href);
self.oninstall = (e) =>
  e.waitUntil(caches.open(version).then((cache) => cache.addAll(assets)));
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("atlas-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      ),
  );
self.onfetch = (e) => {
  if (assets.includes(e.request.url))
    e.respondWith(
      caches
        .open(version)
        .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
    );
};
