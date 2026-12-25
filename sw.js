// Keeps a copy of the game on the device so it works offline.
// It opens the saved copy straight away, then quietly fetches any newer
// version in the background. Changes show up the next time the game opens.
const CACHE = 'fruit-splash';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'fonts/lilita-one.woff2', 'fonts/nunito.woff2'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const key = request.mode === 'navigate' ? './' : request;
  const fresh = caches.open(CACHE).then(async c => {
    const res = await fetch(request.url, { cache: 'no-cache' });
    if (res.ok) await c.put(key, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
