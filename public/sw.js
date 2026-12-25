const CACHE_NAME = "valoguess-static-v1";
const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <title>ValoGuess — Offline</title>
  <style>
    body{margin:0;min-height:100dvh;display:flex;align-items:center;justify-content:center;background:#181A1C;color:#F3EFE6;font-family:system-ui,-apple-system,sans-serif;padding:24px;box-sizing:border-box}
    .card{max-width:360px;width:100%;background:#222428;border:1px solid #34373D;border-radius:16px;padding:28px 24px;text-align:center}
    h1{margin:0 0 8px;font-size:20px;font-weight:800;letter-spacing:-0.02em}
    p{margin:0 0 20px;font-size:14px;line-height:1.5;color:#A7A299}
    button{background:#E8454E;color:#FAF7F0;border:0;border-radius:10px;padding:10px 20px;font-size:14px;font-weight:700;cursor:pointer}
  </style>
</head>
<body>
  <main class="card">
    <h1>You're offline</h1>
    <p>Reconnect to the internet to jump back into ValoGuess matches.</p>
    <button type="button" onclick="location.reload()">Retry</button>
  </main>
</body>
</html>`;

const STATIC_PREFIXES = ["/agents/", "/callouts/", "/icons/"];
const STATIC_FILES = new Set(["/logo.webp", "/logo.svg"]);

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("valoguess-static-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_next/data/") ||
    url.pathname.startsWith("/admin")
  ) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 503,
            headers: { "content-type": "text/html; charset=utf-8" },
          }),
      ),
    );
    return;
  }

  const isCacheableAsset =
    STATIC_FILES.has(url.pathname) ||
    STATIC_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));

  if (!isCacheableAsset) return;

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      }),
    ),
  );
});
