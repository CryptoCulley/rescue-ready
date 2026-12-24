// Rescue Ready, kept on the phone. Bump nothing by hand: this file is rebuilt with the game.
const V = 'rescue-ready-e373a81e22';
const SHELL = [
  "./",
  "index.html",
  "assets/three.min.js",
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
// The 3D models keep to a cache of their own, each under a mark of its contents, so an update only fetches the ones that changed.
const MODELS = 'rr-models', M = {"connor.glb":"0b4eda47","deer.glb":"3fb2afd3","harry.glb":"4a208c76","longhair.glb":"956b2d1d","mack.glb":"05a60871","o-appliances.glb":"86968159","o-bench.glb":"7a2d534d","o-boat.glb":"f0098e35","o-boulder.glb":"5fd86897","o-boxcar.glb":"3f203a48","o-campfire.glb":"05547258","o-carohorse.glb":"8990045b","o-carstack.glb":"a109a51d","o-cattails.glb":"4c6a0509","o-chair.glb":"a69d97f9","o-citybin.glb":"f0b5edfc","o-crane.glb":"fd9d5147","o-crates.glb":"fdea0615","o-crow.glb":"774476d1","o-duck.glb":"aa360f7f","o-dumpster.glb":"9e15766e","o-flowercart.glb":"ecf0c454","o-foodcart.glb":"43492ff1","o-foodtruck.glb":"08ef5c37","o-fountain.glb":"220dffe4","o-goose.glb":"c4689e28","o-harvest.glb":"a26bbd00","o-heron.glb":"f0282b55","o-hydrant.glb":"5e65c3b8","o-lamp.glb":"c66b2242","o-lilypads.glb":"37807248","o-mailbox.glb":"8eb69655","o-maple.glb":"83f36519","o-meter.glb":"12be7551","o-newsbox.glb":"c2339026","o-oak.glb":"7790c0b8","o-pickup.glb":"671eeaba","o-picnic.glb":"a6ab0274","o-pigeon.glb":"3c358746","o-playset.glb":"fb89129d","o-rabbit.glb":"cce37fc1","o-rat.glb":"4dde7343","o-roses.glb":"fdcb0c71","o-rowboat.glb":"e56926f4","o-scarecrow.glb":"bff134b1","o-scrapheap.glb":"996dfcfb","o-sedan.glb":"b63b2e47","o-shrub.glb":"232783d8","o-squirrel.glb":"4b07d434","o-stall.glb":"37734655","o-suv.glb":"6b665380","o-tent.glb":"72bcfc2e","o-tirepile.glb":"eda120fb","o-trashcan.glb":"8412601d","o-treehouse.glb":"3665f30c","o-tulips.glb":"4cec20f1","o-van.glb":"e9ee39cb","o-watertower.glb":"4a742df4","o-wildflowers.glb":"77c40406","o-wreck.glb":"57e0851d","p-capman.glb":"62a435b4","p-cook.glb":"861bae88","p-dress.glb":"c5847729","p-longhair.glb":"822150c8","p-man.glb":"455db16f","p-officer.glb":"b2a04466","p-oldman.glb":"364d8a07","p-oldwoman.glb":"31e11f63","p-vet.glb":"88d0a8ab","p-waitress.glb":"25183127","p-woman.glb":"7665c2a7","pig.glb":"fea712df","raccoon.glb":"ac45275f","retriever.glb":"cc75afd3","shepherd.glb":"900cc41a","siamese.glb":"cfd5fc32","terrier.glb":"10b3a17a","tuxedo.glb":"01d45b4a"};
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => caches.open(MODELS)).then(c => Promise.all(['mack', 'connor', 'tuxedo'].map(async n => { const k = 'assets/' + n + '.glb?' + M[n + '.glb']; if (!await c.match(k)) await c.add(k); }).map(q => q.catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k !== V && k.startsWith('rescue-ready-'));
  await Promise.all(old.map(k => caches.delete(k)));
  const mc = await caches.open(MODELS), want = new Set(Object.keys(M).map(n => n + '?' + M[n]));
  for (const q of await mc.keys()) { const u = new URL(q.url); if (!want.has(u.pathname.split('/').pop() + u.search)) await mc.delete(q); }
  await self.clients.claim();
  // An update lands seconds after someone opens the page, while they are still looking at the last version: open the new one for them.
  // An invite link needs this, or the first tap would start the old game alone. Not waited for: the load can only begin once this step ends.
  if (old.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  const at = new URL(r.url);
  if (r.method !== 'GET' || at.origin !== location.origin || at.pathname.startsWith('/beta/')) return;
  const name = at.pathname.split('/').pop();
  if (M[name]) {
    e.respondWith(caches.open(MODELS).then(async c => {
      const key = at.origin + at.pathname + '?' + M[name], hit = await c.match(key);
      if (hit) return hit;
      const res = await fetch(key);
      if (res && res.ok) c.put(key, res.clone()).catch(() => {});
      return res;
    }));
    return;
  }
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
