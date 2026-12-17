const shell = 'drive-v41';
const scope = self.registration.scope;
const resources = ['./','index.html','auth-v41.css','app-v41.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-32.png'].map(file => new URL(file,scope).href);
self.addEventListener('install', e=>e.waitUntil((async()=>{
 const cache = await caches.open(shell);
 await cache.addAll(resources.map(href=>new Request(href,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
 for (const key of await caches.keys()) if (/^drive-v\d+$/.test(key)&&key!==shell) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch', e=>{
 const request=e.request;
 if (request.method!=='GET'||!resources.includes(request.url))return;
 e.respondWith(fetch(request,{cache:'no-cache'}).catch(async()=> (await caches.match(request))||Response.error()));
});
