// Rescue Ready, kept on the phone. Bump nothing by hand: this file is rebuilt with the game.
const V = 'rescue-ready-fc11f294d5';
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
const MODELS = 'rr-models', M = {"connor.rrm":"5f718004","deer.rrm":"5d15cdf8","harry.rrm":"5468a6fe","longhair.rrm":"d756b7bf","mack.rrm":"7848529a","o-appliances.rrm":"fdfe3963","o-bench.rrm":"db6fe87f","o-boat.rrm":"f891a1bf","o-boulder.rrm":"dda7db09","o-boxcar.rrm":"de39a47f","o-campfire.rrm":"4bfaed7d","o-carohorse.rrm":"088dc3c0","o-carstack.rrm":"3c380352","o-cattails.rrm":"84f66a89","o-chair.rrm":"417d56f4","o-citybin.rrm":"4b58710b","o-crane.rrm":"08b708d0","o-crates.rrm":"c692fdd9","o-crow.rrm":"06874439","o-duck.rrm":"456a0b10","o-dumpster.rrm":"d9e07abb","o-flowercart.rrm":"06fa24b6","o-foodcart.rrm":"4ab973a0","o-foodtruck.rrm":"fe95dfc0","o-fountain.rrm":"eaaf9117","o-goose.rrm":"8486b4f1","o-harvest.rrm":"4f0c9ce7","o-heron.rrm":"448cc51e","o-hydrant.rrm":"e2672628","o-lamp.rrm":"3a6569ad","o-lilypads.rrm":"49423ad5","o-mailbox.rrm":"ea9d08e1","o-maple.rrm":"2347f736","o-meter.rrm":"7f6417cd","o-newsbox.rrm":"2d66b545","o-oak.rrm":"1b1a8cde","o-pickup.rrm":"b734a9b2","o-picnic.rrm":"4d0c4a98","o-pigeon.rrm":"f194fc9e","o-playset.rrm":"fbebc017","o-rabbit.rrm":"18b81c7f","o-rat.rrm":"f022d23a","o-roses.rrm":"8cb7f14d","o-rowboat.rrm":"2cd1a54d","o-scarecrow.rrm":"169018ba","o-scrapheap.rrm":"9617f265","o-sedan.rrm":"a096fc49","o-shrub.rrm":"0d7df1a8","o-squirrel.rrm":"b3273b3b","o-stall.rrm":"6e2182c9","o-suv.rrm":"e5f8c7e1","o-tent.rrm":"80577bb9","o-tirepile.rrm":"e7a52626","o-trashcan.rrm":"f4605cf9","o-treehouse.rrm":"828fe978","o-tulips.rrm":"e99267ac","o-van.rrm":"954fb249","o-watertower.rrm":"d19eba40","o-wildflowers.rrm":"43a3edaf","o-wreck.rrm":"004d0ed9","p-capman.rrm":"784021de","p-cook.rrm":"afa52eb2","p-dress.rrm":"0cc70731","p-longhair.rrm":"723f4ec7","p-man.rrm":"593882cd","p-officer.rrm":"4805ddda","p-oldman.rrm":"78b84b59","p-oldwoman.rrm":"4c0e33ff","p-vet.rrm":"ee34484a","p-waitress.rrm":"32c0552f","p-woman.rrm":"d4124f55","pig.rrm":"af9ef984","raccoon.rrm":"8a0b045b","retriever.rrm":"4c806bdf","shepherd.rrm":"edec3bc7","siamese.rrm":"7aa95dde","terrier.rrm":"88ce6c2e","tuxedo.rrm":"465866a2"};
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => caches.open(MODELS)).then(c => Promise.all(['mack', 'connor', 'tuxedo'].map(async n => { const k = 'assets/' + n + '.rrm?' + M[n + '.rrm']; if (!await c.match(k)) await c.add(k); }).map(q => q.catch(() => {})))).then(() => self.skipWaiting()));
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
