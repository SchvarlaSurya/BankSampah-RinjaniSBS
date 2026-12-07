const CACHE_NAME = "sbs-rinjani-static-v1";

const PRECACHE_ASSETS = [
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/icon-maskable-512x512.png",
  "/apple-icon.png",
  "/icon.svg",
];

const SAFE_STATIC_PREFIXES = ["/_next/static/", "/icons/"];
const SAFE_STATIC_FILES = new Set([
  "/icon.svg",
  "/apple-icon.png",
  "/logo-sbs.svg",
  "/logo-sbs-gelap.svg",
  "/rinjani-bg.webp",
]);

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Koneksi Terputus | Bank Sampah Unit SBS Rinjani</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #f5f6f3;
      color: #1c211c;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e6df;
      border-radius: 1rem;
      max-width: 26rem;
      width: 100%;
      padding: 2rem 1.5rem;
      text-align: center;
      box-shadow: 0 4px 16px rgba(23, 77, 43, 0.06);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 3.5rem;
      height: 3.5rem;
      border-radius: 0.875rem;
      background-color: #174D2B;
      color: #F59E0B;
      margin-bottom: 1.25rem;
    }
    h1 {
      font-size: 1.25rem;
      font-weight: 700;
      color: #174D2B;
      margin-bottom: 0.5rem;
    }
    p {
      font-size: 0.875rem;
      line-height: 1.5;
      color: #525c52;
      margin-bottom: 1.5rem;
    }
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 2.75rem;
      border: none;
      border-radius: 0.5rem;
      background-color: #174D2B;
      color: #ffffff;
      font-size: 0.9375rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background-color: #123d22; }
  </style>
</head>
<body>
  <main class="card">
    <div class="badge" aria-hidden="true">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="2" x2="22" y1="2" y2="22" />
        <path d="M8.5 16.5a5 5 0 0 1 7 0" />
        <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
        <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
        <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
        <path d="M5 12.86a10 10 0 0 1 5.17-2.89" />
        <line x1="12" x2="12.01" y1="20" y2="20" />
      </svg>
    </div>
    <h1>Koneksi Internet Terputus</h1>
    <p>Pastikan perangkat Anda terhubung ke internet untuk mengakses data transaksi dan saldo Bank Sampah Unit SBS Rinjani.</p>
    <button type="button" onclick="window.location.reload()">Coba Lagi</button>
  </main>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(PRECACHE_ASSETS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isSafeStaticAsset(pathname) {
  if (SAFE_STATIC_FILES.has(pathname)) return true;
  return SAFE_STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Jangan pernah cache API, autentikasi, atau rute privat dinamis
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/nasabah") ||
    url.pathname.startsWith("/login") ||
    url.pathname.startsWith("/ganti-password")
  ) {
    if (request.mode === "navigate") {
      event.respondWith(
        fetch(request).catch(
          () =>
            new Response(OFFLINE_HTML, {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
            }),
        ),
      );
    }
    return;
  }

  // Navigasi halaman publik: network-first dengan fallback offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
          }),
      ),
    );
    return;
  }

  // Hanya cache aset statis yang aman
  if (isSafeStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok && response.type === "basic") {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      }),
    );
  }
});
