const CACHE_NAME = "saferouteplus-offline-v15";
const READY_KEY = "/_offline-pack-ready.json";
const PUBLIC_FILES = ["/manifest.json", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png", "/badge-96.png", "/newappqr.png"];
const STATIC_PATH = "/_next/static/";

async function precacheApp() {
  const cache = await caches.open(CACHE_NAME);
  const page = await fetch("/", { cache: "reload" });
  if (!page.ok) throw new Error("SafeRoutePlus could not be downloaded for offline use.");
  const html = await page.clone().text();
  await cache.put("/", page);

  const assets = new Set(PUBLIC_FILES);
  for (const match of html.matchAll(/(?:src|href)=["']([^"']*\/_next\/static\/[^"']+)["']/g)) {
    assets.add(new URL(match[1], self.location.origin).href);
  }

  const stylesheets = [...assets].filter((asset) => asset.split("?")[0].endsWith(".css"));
  for (const stylesheet of stylesheets) {
    const response = await fetch(stylesheet);
    if (!response.ok) throw new Error(`Failed to cache ${stylesheet}`);
    const css = await response.clone().text();
    await cache.put(stylesheet, response);
    for (const match of css.matchAll(/url\(["']?([^)'"]+)["']?\)/g)) {
      const asset = new URL(match[1], new URL(stylesheet, self.location.origin));
      if (asset.pathname.startsWith(STATIC_PATH)) assets.add(asset.href);
    }
  }

  const downloads = [...assets].filter((asset) => !asset.split("?")[0].endsWith(".css"));
  const results = await Promise.allSettled(downloads.map(async (asset) => {
    const response = await fetch(asset);
    if (!response.ok) throw new Error(`Failed to cache ${asset}`);
    await cache.put(asset, response);
  }));
  if (results.some((result) => result.status === "rejected")) {
    throw new Error("Some SafeRoutePlus files could not be saved offline.");
  }
  const entries = await cache.keys();
  let bytes = 0;
  for (const request of entries) {
    const response = await cache.match(request);
    if (response) bytes += Number(response.headers.get("content-length")) || (await response.clone().arrayBuffer()).byteLength;
  }
  await cache.put(READY_KEY, new Response(JSON.stringify({ ready: true, bytes, savedAt: new Date().toISOString() }), { headers: { "Content-Type": "application/json" } }));
  return { bytes };
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheApp().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: "window" });
    const cache = await caches.open(CACHE_NAME);
    const ready = await cache.match(READY_KEY);
    clients.forEach((client) => client.postMessage({ type: ready ? "OFFLINE_READY" : "OFFLINE_NOT_READY", version: CACHE_NAME }));
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "CHECK_OFFLINE_READY") {
    event.waitUntil(caches.open(CACHE_NAME).then(async (cache) => {
      const ready = await cache.match(READY_KEY);
      const data = ready ? await ready.json() : {};
      event.source?.postMessage({ type: ready ? "OFFLINE_READY" : "OFFLINE_NOT_READY", version: CACHE_NAME, bytes: data.bytes || 0 });
    }));
  }
  if (event.data?.type === "DOWNLOAD_OFFLINE_PACK") {
    event.waitUntil(precacheApp().then(({ bytes }) => event.source?.postMessage({ type: "OFFLINE_READY", version: CACHE_NAME, bytes })).catch(() => event.source?.postMessage({ type: "OFFLINE_FAILED", version: CACHE_NAME })));
  }
});

self.addEventListener("push", (event) => {
  let payload = { title: "SafeRoutePlus alert", body: "A new nearby hazard report is available.", url: "/" };
  try { if (event.data) payload = { ...payload, ...event.data.json() }; } catch {}
  event.waitUntil(self.registration.showNotification(payload.title, {
    body: payload.body,
    icon: "/icon-192.png",
    badge: "/badge-96.png",
    tag: payload.tag || "saferouteplus-hazard",
    data: { url: payload.url || "/" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (clients) => {
    const existing = clients.find((client) => new URL(client.url).origin === self.location.origin);
    if (existing) { await existing.navigate(url); return existing.focus(); }
    return self.clients.openWindow(url);
  }));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;

  const url = new URL(event.request.url);
  if (url.pathname.startsWith(STATIC_PATH) || PUBLIC_FILES.includes(url.pathname)) {
    event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      }
      return response;
    })));
    return;
  }

  if (event.request.mode === "navigate") {
    // Each page is stored under its own path, so visiting one never replaces the offline SOS screen.
    const offlinePage = url.pathname === "/" || url.pathname === "/privacy";
    event.respondWith(fetch(event.request).then((response) => {
      if (response.ok && offlinePage) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy));
      }
      return response;
    }).catch(async () => (await caches.match(url.pathname)) || caches.match("/")));
  }
});
