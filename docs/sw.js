// The first game is gone. This replaces its worker on phones that still have it: throw its stored copy away, then leave.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('muffin-')).map(n=>caches.delete(n)))).then(()=>self.registration.unregister())));
