// L'ancien site gardait ses pages dans le navigateur. Ceci les libère, pour que la page du moment s'affiche.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((noms) => Promise.all(noms.map((n) => caches.delete(n)))).then(() => self.registration.unregister())));
