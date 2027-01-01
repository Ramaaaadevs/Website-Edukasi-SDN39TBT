// Service Worker ringan 60KUIZ: cache aset statis agar tetap lancar saat koneksi desa naik-turun.
const CACHE_NAME = "60kuiz-cache-v1";
const CORE_ASSETS = [
  "/",
  "/modul",
  "/ujian",
  "/images/IconLogo.png",
  "/images/anak juara 1_1.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;

  // Untuk aset gambar & _next/static: cache-first supaya hemat kuota
  if (
    req.url.includes("/images/") ||
    req.url.includes("/img-ipa/") ||
    req.url.includes("/tim-kkn/") ||
    req.url.includes("/_next/static/")
  ) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // Untuk navigasi halaman: network-first dengan fallback cache
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.headers.get("content-type")?.includes("text/html")) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("/")))
  );
});
