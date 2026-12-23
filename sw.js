// Rescue Ready, kept on the phone. Bump nothing by hand: this file is rebuilt with the game.
const V = 'rescue-ready-80ad16de5a';
const SHELL = [
  "./",
  "index.html",
  "assets/three.min.js",
  "assets/mack.glb",
  "assets/connor.glb",
  "assets/tuxedo.glb",
  "assets/fonts.css",
  "assets/bricolage.woff2",
  "assets/figtree.woff2",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-512-maskable.png",
  "apple-touch-icon.png",
  "favicon-32.png"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k !== V && k.startsWith('rescue-ready-'));
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  // An update lands seconds after someone opens the page, while they are still looking at the last version: open the new one for them.
  // An invite link needs this, or the first tap would start the old game alone. Not waited for: the load can only begin once this step ends.
  if (old.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  const at = new URL(r.url);
  if (r.method !== 'GET' || at.origin !== location.origin || at.pathname.startsWith('/beta/')) return;
  // The page itself: show the copy we have at once, and quietly pick up a newer one for next time.
  if (r.mode === 'navigate') {
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match('index.html');
      const net = fetch(r).then(res => { if (res && res.ok) c.put('index.html', res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r);
    if (hit) return hit;
    const res = await fetch(r);
    if (res && res.ok) c.put(r, res.clone());
    return res;
  }));
});
