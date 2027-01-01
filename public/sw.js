// Map Explorer offline support (hand-written, no build step).
// Pages: network first, saved copy when offline. Next.js static files and map data: cache first.
// Wikimedia photos: cached the first time they are seen. "Save for offline" in Parent Corner
// sends a list of pages; each page and the script/style files it uses are stored.
const VERSION = "v2"; // language packs are /_next/static chunks and fonts are /fonts/*.woff2: both cache first
const PAGES = "mx-pages-" + VERSION, STATIC = "mx-static-" + VERSION, PHOTOS = "mx-photos-v1";
const CORE = ["/", "/explore", "/world", "/states", "/districts", "/puzzle", "/games", "/quiz", "/progress", "/landmarks", "/cultures", "/books", "/today", "/data/india.topo.json", "/data/world.topo.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(saveAll(CORE).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  const keep = [PAGES, STATIC, PHOTOS];
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("mx-") && !keep.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isStatic = (u) => u.pathname.startsWith("/_next/static/") || u.pathname.startsWith("/data/") || u.pathname.startsWith("/lang/") || u.pathname.startsWith("/fonts/") || u.pathname.startsWith("/m3/") || u.pathname.startsWith("/ios/") || /\.(svg|ico|woff2?)$/.test(u.pathname);

async function cacheFirst(cacheName, req) {
  const c = await caches.open(cacheName);
  const hit = await c.match(req, { ignoreSearch: false });
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok || r.type === "opaque") c.put(req, r.clone());
  return r;
}

async function page(req) {
  const c = await caches.open(PAGES);
  try {
    const r = await fetch(req);
    if (r.ok) c.put(new URL(req.url).pathname, r.clone());
    return r;
  } catch {
    const u = new URL(req.url);
    return (await c.match(u.pathname)) || (await c.match("/")) || new Response("<h1>You're offline</h1><p>Open Map Explorer again when you're back online.</p>", { headers: { "content-type": "text/html" } });
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (u.pathname === "/sw.js") return;
    if (req.mode === "navigate") return e.respondWith(page(req));
    if (req.headers.get("RSC")) return; // Next falls back to a full page load (served above) when this fails offline
    if (isStatic(u)) return e.respondWith(cacheFirst(STATIC, req).catch(() => caches.match(req)));
  } else if (u.host === "upload.wikimedia.org") {
    e.respondWith(cacheFirst(PHOTOS, req).catch(() => Response.error()));
  }
});

// store one page and every script and stylesheet it links to
async function savePage(path) {
  if (path.startsWith("/data/") || path.startsWith("/fonts/")) { const c = await caches.open(STATIC); const r = await fetch(path); if (r.ok) await c.put(path, r); return; }
  const r = await fetch(path, { credentials: "same-origin" });
  if (!r.ok) return;
  const html = await r.clone().text();
  await (await caches.open(PAGES)).put(path, r);
  const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&")))];
  const s = await caches.open(STATIC);
  await Promise.all(assets.map(async (a) => { if (!(await s.match(a))) { try { const x = await fetch(a); if (x.ok) await s.put(a, x); } catch {} } }));
}
async function saveAll(paths, port) {
  let done = 0;
  for (let i = 0; i < paths.length; i += 4) {
    await Promise.all(paths.slice(i, i + 4).map((p) => savePage(p).catch(() => {})));
    done = Math.min(paths.length, i + 4);
    port?.postMessage({ done, total: paths.length });
  }
  port?.postMessage({ done: paths.length, total: paths.length, finished: true });
}
self.addEventListener("message", (e) => {
  if (e.data?.type === "save-offline" && Array.isArray(e.data.paths)) e.waitUntil(saveAll(e.data.paths, e.ports[0]));
});
