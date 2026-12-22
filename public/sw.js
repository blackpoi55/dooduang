/* ดูดวง service worker — offline support */
const VERSION = "v6";
const STATIC_CACHE = `dd-static-${VERSION}`;
const PAGE_CACHE = `dd-pages-${VERSION}`;
const RUNTIME_CACHE = `dd-runtime-${VERSION}`;

const PAGES = ["/", "/tarot", "/tarot/cards", "/horoscope", "/numerology", "/siamsi", "/playing-cards", "/love-match", "/crystal-ball"];
const DECK = ["major", "wands", "cups", "swords", "pentacles"].flatMap((suit) =>
  Array.from({ length: suit === "major" ? 22 : 14 }, (_, i) =>
    `/cards/${suit}-${String(i + (suit === "major" ? 0 : 1)).padStart(2, "0")}.webp`
  )
);
const EXTRA = [...DECK, "/cards/back.webp", "/velvet.webp", "/crystal-orb.webp", "/hero-0.webp", "/hero-1.webp", "/hero-2.webp", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icon.svg", "/apple-icon.png"];

/** Pull every /_next/static asset referenced by a page or stylesheet so the app works offline right after install. */
async function collectAssets(text) {
  const found = new Set();
  const re = /\/_next\/static\/[^"'\s)\\]+/g;
  let m;
  while ((m = re.exec(text))) found.add(m[0]);
  return [...found];
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGE_CACHE);
      const statics = await caches.open(STATIC_CACHE);
      const assets = new Set();
      for (const url of PAGES) {
        try {
          const res = await fetch(url, { cache: "reload" });
          if (!res.ok) continue;
          await pages.put(url, res.clone());
          (await collectAssets(await res.text())).forEach((a) => assets.add(a));
        } catch {}
      }
      // stylesheets reference fonts
      for (const a of [...assets]) {
        if (a.endsWith(".css")) {
          try {
            const css = await (await fetch(a)).text();
            (await collectAssets(css)).forEach((x) => assets.add(x));
          } catch {}
        }
      }
      await Promise.allSettled([...assets].map((a) => statics.add(a)));
      await Promise.allSettled(EXTRA.map((a) => statics.add(a)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC_CACHE, PAGE_CACHE, RUNTIME_CACHE];
      for (const key of await caches.keys()) if (!keep.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Immutable build assets: cache first
  if (url.pathname.startsWith("/_next/static/") || url.pathname.endsWith(".webp")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(STATIC_CACHE).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Page navigations: network first, fall back to cache, then home
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok) (await caches.open(PAGE_CACHE)).put(url.pathname, res.clone());
          return res;
        } catch {
          return (
            (await caches.match(url.pathname, { ignoreSearch: true })) ||
            (await caches.match("/")) ||
            new Response("<h1>ออฟไลน์</h1>", { headers: { "Content-Type": "text/html; charset=utf-8" } })
          );
        }
      })(),
    );
    return;
  }

  // Everything else (RSC payloads, icons, manifest): stale-while-revalidate
  event.respondWith(
    (async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      const hit = (await cache.match(req)) || (await caches.match(req, { ignoreVary: true }));
      const network = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => undefined);
      return hit || (await network) || Response.error();
    })(),
  );
});
