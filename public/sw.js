// QM Equipo — Lightweight, session-safe Service Worker for /admin PWA
// Caches ONLY static icons & logo; NEVER caches authenticated HTML, cookies, APIs or Server Actions.
const CACHE_NAME = "qm-equipo-static-v1";
const STATIC_ASSETS = [
  "/logo-qm.png",
  "/icons/qm-icon-192.png",
  "/icons/qm-icon-512.png",
  "/icons/qm-maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/admin-manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first ONLY for static icons and manifest
  if (
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/logo-qm.png" ||
    url.pathname === "/admin-manifest.webmanifest"
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // Always network-first for navigation & live data (with clean offline notice if no signal)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            `<!doctype html><html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Sin conexión · QM Equipo</title><style>body{font-family:system-ui,-apple-system,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;background:#f8fafc;color:#0f172a;padding:24px;text-align:center}.card{max-width:340px;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:28px;box-shadow:0 4px 20px rgba(0,0,0,.04)}h1{font-size:18px;margin:0 0 8px}p{font-size:13px;color:#475569;margin:0 0 18px;line-height:1.5}button{background:#009fe3;color:#fff;border:0;border-radius:999px;padding:10px 20px;font-weight:600;font-size:13px;cursor:pointer}</style></head><body><div class="card"><h1>Sin conexión a internet</h1><p>QM Equipo necesita señal para sincronizar reservas y reportes en vivo con el taller.</p><button onclick="location.reload()">Reintentar</button></div></body></html>`,
            { headers: { "Content-Type": "text/html; charset=utf-8" }, status: 503 }
          )
      )
    );
  }
});
