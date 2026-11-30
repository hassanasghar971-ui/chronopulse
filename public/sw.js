/* ChronoPulse service worker. Koi build step ya env var nahi.
 * Strategy changes ke baad VERSION bump karo, purane caches activate par delete ho jate hain.
 * Limitation: ye offline loading aur notification click ke liye hai.
 * Web apps band tab ya sleeping device par alarm nahi baja sakti (push/background sync yahan nahi). */

const VERSION = "v1";
const STATIC_CACHE = "cp-static-" + VERSION;
const PAGE_CACHE = "cp-pages-" + VERSION;
const MAX_PAGES = 60;

const PRECACHE_PAGES = ["/offline.html", "/", "/timer", "/stopwatch"];
const PRECACHE_ASSETS = ["/icon.svg", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGE_CACHE);
      await Promise.all(
        PRECACHE_PAGES.map((u) => pages.add(new Request(u, { cache: "reload" })).catch(() => {}))
      );
      const assets = await caches.open(STATIC_CACHE);
      await Promise.all(PRECACHE_ASSETS.map((u) => assets.add(u).catch(() => {})));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC_CACHE, PAGE_CACHE];
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("cp-") && !keep.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

/* Query params (?t=..., ?source=pwa) static HTML ko nahi badalte, isliye key = origin + pathname. */
function pageKey(url) {
  return url.origin + url.pathname;
}

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length > max) {
    await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
  }
}

async function networkFirstPage(req) {
  const url = new URL(req.url);
  const cache = await caches.open(PAGE_CACHE);
  try {
    const res = await fetch(req);
    if (res.ok && res.type === "basic" && !res.redirected) {
      await cache.put(pageKey(url), res.clone());
      trim(PAGE_CACHE, MAX_PAGES);
    }
    return res;
  } catch (err) {
    return (await cache.match(pageKey(url))) || (await cache.match("/offline.html")) || Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req, event) {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(req);
  const net = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    })
    .catch(() => null);
  if (hit) {
    event.waitUntil(net);
    return hit;
  }
  return (await net) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // AdSense/Adsterra/analytics untouched
  if (url.pathname === "/sw.js" || url.pathname.startsWith("/api/")) return;
  // Next App Router client-navigation / prefetch (RSC) requests ko cache mat karo
  if (req.headers.get("RSC") || req.headers.get("Next-Router-Prefetch") || url.searchParams.has("_rsc")) return;

  if (req.mode === "navigate") {
    event.respondWith(networkFirstPage(req));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(req));
    return;
  }
  if (/\.(?:svg|png|jpe?g|webp|avif|ico|woff2?|css|js)$/.test(url.pathname) || url.pathname === "/manifest.webmanifest") {
    event.respondWith(staleWhileRevalidate(req, event));
  }
});

/* Notification click: existing window ko focus karo, warna naya kholo. */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    (async () => {
      const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const same = list.find((c) => new URL(c.url).pathname === target);
      const any = same || list[0];
      if (any && "focus" in any) {
        await any.focus();
        return;
      }
      await self.clients.openWindow(target);
    })()
  );
});
