// كشتة في حائل service worker (v53, 2026-12-04): fast and works offline in the desert.
// - pages (HTML): network first with a 2.5 s timeout, then the saved copy — so a weak signal never leaves a blank screen
// - the site's own files (css, js, images, icons, json): served instantly from the saved copy, refreshed in the background
// - directory data from Supabase (providers, ratings, availability, spots, offers): network first, last copy offline
// - provider photos + Unsplash: cache first
// - supabase-js and fonts from the CDN: stale-while-revalidate, so the app still boots offline
const CACHE = "kashta-v56";
const SHELL = ["/", "/index.html", "/styles.css", "/enhance.css", "/redesign.css", "/kit.css", "/app.js", "/config.js", "/deals.js", "/home.js", "/ui-fixes.js",
  "/bnav.js", "/sky-time.js", "/hailmap.js", "/chapters.js", "/skeleton.js", "/empty-state.js", "/micro.js", "/toast.js", "/redesign.js", "/worlds.js",
  "/logo.png", "/logo-96.webp", "/home-v2.js", "/geo-pick.js", "/provider-v2.js", "/cat-v2.js", "/register-v2.js", "/favicon-48.png", "/icon-192.png", "/icon-512.png", "/privacy.html", "/seasons/", "/tonight/", "/map/"];
const DATA = /\/rest\/v1\/(providers|provider_stats|busy_slots|spots|spot_photos|deals|reviews)(\?|$)/;
const STATIC = /\.(css|js|png|jpe?g|webp|svg|ico|json|webmanifest|woff2?)$/i;

// Precache file by file (v45): addAll() is all-or-nothing, so one file dropped by a weak signal used to cancel the whole
// offline copy. Now every file that arrives is kept, and anything missing is fetched again on a later page visit.
let lastTopUp = 0;
const topUp = () => caches.open(CACHE).then(async (c) => {
  const have = new Set((await c.keys()).map((r) => new URL(r.url).pathname));
  await Promise.all(SHELL.filter((u) => !have.has(u)).map((u) => c.add(u).catch(() => {})));
});
self.addEventListener("install", (n) => { n.waitUntil(topUp().then(() => self.skipWaiting())); });
self.addEventListener("activate", (n) => {
  n.waitUntil(caches.keys().then((t) => Promise.all(t.filter((i) => !i.startsWith(CACHE)).map((i) => caches.delete(i)))).then(() => self.clients.claim()));
});

const put = (name, req, res) => { if (res && (res.ok || res.type === "opaque")) { const c = res.clone(); caches.open(name).then((x) => x.put(req, c)); } return res; };

const networkFirst = (req, name, fallback, timeoutMs) => new Promise((resolve) => {
  let done = false;
  const fromCache = () => caches.open(name).then((x) => x.match(req)).then((hit) => hit || (fallback ? fallback() : Response.error()));
  const timer = timeoutMs ? setTimeout(() => { fromCache().then((r) => { if (!done && r && r.type !== "error") { done = true; resolve(r); } }); }, timeoutMs) : null;
  fetch(req).then((res) => { put(name, req, res); if (!done) { done = true; clearTimeout(timer); resolve(res); } })
    .catch(() => fromCache().then((r) => { if (!done) { done = true; clearTimeout(timer); resolve(r); } }));
});

const cacheFirst = (req, name) => caches.open(name).then(async (x) => {
  const hit = await x.match(req); if (hit) return hit;
  return put(name, req, await fetch(req));
});

const staleWhileRevalidate = (req, name) => caches.open(name).then(async (x) => {
  const hit = await x.match(req);
  const net = fetch(req).then((res) => put(name, req, res)).catch(() => hit);
  return hit || net;
});

self.addEventListener("fetch", (n) => {
  const t = n.request;
  if (t.method !== "GET") return;
  const i = new URL(t.url);
  if (i.origin === location.origin) {
    if (t.mode === "navigate") {
      if (Date.now() - lastTopUp > 60000) { lastTopUp = Date.now(); n.waitUntil(topUp()); } // fill what an earlier weak signal missed
      n.respondWith(networkFirst(t, CACHE, () => caches.match(t.url.split("#")[0]).then((h) => h || caches.match("/")).then((h) => h || Response.error()), 2500));
    } else if (STATIC.test(i.pathname) && !i.pathname.endsWith("/sw.js")) {
      n.respondWith(staleWhileRevalidate(t, CACHE));
    } else {
      n.respondWith(networkFirst(t, CACHE));
    }
    return;
  }
  if (i.hostname.endsWith(".supabase.co")) {
    if (i.pathname.includes("/storage/v1/object/public/")) { n.respondWith(cacheFirst(t, CACHE + "-img")); return; }
    // only anonymous reads are cached; a signed-in provider's own requests always go to the network
    const auth = t.headers.get("authorization") || "", key = t.headers.get("apikey") || "";
    if (DATA.test(i.pathname + i.search) && (!auth || auth === "Bearer " + key)) n.respondWith(networkFirst(t, CACHE + "-data"));
    return;
  }
  if (i.hostname === "images.unsplash.com") { n.respondWith(cacheFirst(t, CACHE + "-img")); return; }
  if (i.hostname === "cdn.jsdelivr.net" || i.hostname === "fonts.googleapis.com" || i.hostname === "fonts.gstatic.com") n.respondWith(staleWhileRevalidate(t, CACHE + "-cdn"));
});

self.addEventListener("push", (n) => {
  let t = {};
  try { t = n.data ? n.data.json() : {}; } catch { t = { body: n.data && n.data.text() }; }
  n.waitUntil(self.registration.showNotification(t.title || "كشتة في حائل", { body: t.body || "وصلك طلب حجز جديد", icon: "/icon-192.png", badge: "/icon-192.png", tag: t.tag || "kashta-booking", renotify: !0, lang: "ar", dir: "rtl", vibrate: [120, 60, 120], data: { url: t.url || "/#join" } }));
});
self.addEventListener("notificationclick", (n) => {
  n.notification.close();
  const t = new URL((n.notification.data && n.notification.data.url) || "/#join", self.location.origin).href;
  n.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: !0 }).then((i) => {
    for (const e of i) if (e.url.startsWith(self.location.origin)) return e.focus(), e.navigate(t).catch(() => {});
    return self.clients.openWindow(t);
  }));
});
