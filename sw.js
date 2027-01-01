// Retirement worker for previously installed versions of The Archive.
// Keep this file at the previous sw.js URL so already-registered workers update.
// No fetch handler, no caching, no installation UI, no player-storage changes.
"use strict";
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => {
  const scope = new URL(self.registration.scope);
  const prefix = "the-archive-pwa:" + scope.pathname + ":";
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.allSettled(keys.filter(key => key.startsWith(prefix)).map(key => caches.delete(key)));
    } finally {
      await self.clients.claim();
      await self.registration.unregister();
    }
  })());
});
