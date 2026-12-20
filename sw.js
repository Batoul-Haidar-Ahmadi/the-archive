/* Public installation assets only. No player data, API replies or authentication are cached. */
'use strict';
const scope = new URL(self.registration.scope);
const prefix = 'the-archive-pwa:' + scope.pathname + ':';
const CACHE = prefix + 'v2-gis';
const assets = ['offline.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/icon-maskable-512.png'].map(path => new URL(path,scope).href);
const offline = new URL('offline.html',scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method!=='GET') return;
  const url=new URL(request.url);
  if(url.origin!==scope.origin) return;
  if(request.mode==='navigate' && (url.pathname===scope.pathname || url.pathname===new URL('index.html',scope).pathname)){
    // Network-first, with a clear offline screen. Game and sign-in need a live server.
    event.respondWith(fetch(request,{cache:'no-cache'}).catch(async ()=> (await caches.match(offline)) || Response.error()));
  } else if (assets.includes(url.href)) {
    event.respondWith(fetch(request).catch(async ()=> (await caches.match(request)) || Response.error()));
  }
});
