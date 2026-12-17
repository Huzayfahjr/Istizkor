// Yodla moved to /Yodla/. This worker only removes itself; the caches and saved words belong to the new address too.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister()));
