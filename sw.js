self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>/^drive-v[0-9]+$/.test(k)).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.mode!=='navigate')return;
 const scope=self.registration.scope;
 if(['./','index.html','recover.html'].some(p=>new URL(e.request.url).pathname===new URL(p,scope).pathname))return;
 e.respondWith(Response.redirect('https://driver-ebo.web.app/',302))
});
