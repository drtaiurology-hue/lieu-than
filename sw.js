// Ưu tiên bản mới trên mạng để sửa đổi về liều đến máy ngay; mất mạng hoặc mạng chậm thì dùng bản đã lưu.
const CACHE = 'lieu-than-v8';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/calc.js', 'js/dosing.js', 'js/drugs.js',
  'js/data/helpers.js', 'js/data/beta-lactams.js', 'js/data/antibacterials.js', 'js/data/antivirals.js', 'js/data/others.js',
  'js/data/nebraska.js', 'js/data/nebraska-quotes.js', 'js/data/dialysis.js', 'js/data/dialysis-quotes.js',
  'js/data/rrt.js', 'js/data/pregnancy.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    if (!saved) return fresh;
    fresh.catch(() => {});
    const slow = new Promise(r => setTimeout(r, 2500, saved));
    return Promise.race([fresh.catch(() => saved), slow]);
  })());
});
