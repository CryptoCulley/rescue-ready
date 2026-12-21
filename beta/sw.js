// The test copy always comes fresh from the network. This file also keeps the live game's own offline copy as it was:
// the live game's worker answers for the whole site, and would otherwise store the test page in place of the real one.
self.addEventListener('install', () => self.skipWaiting());
async function mend() {
  const res = await fetch('/index.html', { cache: 'no-store' });
  if (!res.ok) return;
  const body = await res.arrayBuffer(), type = res.headers.get('Content-Type') || 'text/html';
  for (const k of await caches.keys()) if (/^rescue-ready-/.test(k)) {
    const c = await caches.open(k);
    if (await c.match('/index.html')) await c.put('/index.html', new Response(body.slice(0), { headers: { 'Content-Type': type } }));
  }
}
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim();
  // Someone who has played the live game gets its saved page here on the first visit: load again, this time through this worker.
  // Not waited for: the new page load cannot start until this step has finished.
  for (const c of await self.clients.matchAll({ type: 'window' })) if (new URL(c.url).pathname.startsWith('/beta/')) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-store' }));
    e.waitUntil(new Promise(ok => setTimeout(ok, 3000)).then(mend).catch(() => {}));
  }
});
