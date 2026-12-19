/* Offline support: serve from cache, refresh the cache in the background. */
const CACHE = 'hearmenow-v14';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'claude-brain.js', 'data.js', 'config.js', 'icon.svg', 'manifest.webmanifest',
  'callers/arjun.jpg', 'callers/elsa.jpg', 'callers/giulia.jpg', 'callers/haruto.jpg', 'callers/hugo.jpg', 'callers/ines.jpg', 'callers/layla.jpg', 'callers/lea.jpg', 'callers/lena.jpg', 'callers/lukas.jpg', 'callers/marco.jpg', 'callers/mateo.jpg', 'callers/omar.jpg', 'callers/oscar.jpg', 'callers/priya.jpg', 'callers/rafael.jpg', 'callers/sofia.jpg', 'callers/yuki.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
