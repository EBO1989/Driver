self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>/^drive-v[0-9]+$/.test(k)).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{if(new URL(e.request.url).pathname===new URL('recover.html',self.registration.scope).pathname)return;if(e.request.mode==='navigate')e.respondWith(Response.redirect('https://driver-ebo.web.app/',302))});
