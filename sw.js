// Díky tomuto souboru se schránka otevře i bez internetu. Při změně stránky zvýšit VERZE.
const VERZE = '1', CACHE = 'multiai-schranka-' + VERZE;
const SOUBORY = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SOUBORY)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((k) => Promise.all(k.filter((n) => n.startsWith('multiai-schranka-') && n !== CACHE).map((n) => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Sdílený text je v adrese, proto se stránka ukládá vždy jen pod adresou bez něj
  const klic = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(klic, { cache: 'no-cache', signal: AbortSignal.timeout(3500) });
      if (r.ok) { await cache.put(klic, r.clone()); return r; }
    } catch { /* bez signálu se použije uložená verze */ }
    return (await cache.match(klic)) || Response.error();
  })());
});
