// Yodla — offline support. Bump VERSION when the list of shell files or an icon changes.
// The cache name starts with "yodla-": Istizkor lives on the same origin and only removes its own caches.
const VERSION = 'yodla-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const timeout = ms => new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('yodla-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return; // AI server calls go straight to the network
  const url = new URL(req.url);

  // The page: fresh when online, the saved copy when offline or slow
  if (req.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await Promise.race([fetch(req, { cache: 'no-cache' }), timeout(4000)]);
        if (res.ok) e.waitUntil(cache.put('./index.html', res.clone()));
        return res;
      } catch {
        return (await cache.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // Icons and manifest: cache first
  if (url.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then(async c => (await c.match(req)) || fetch(req)));
    return;
  }

  // Google Fonts: cached copy at once, refreshed in the background
  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      });
      if (!hit) return net;
      e.waitUntil(net.catch(() => {}));
      return hit;
    }));
  }
});
