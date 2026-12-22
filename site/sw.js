const shell = 'drive-v71';
const scope = self.registration.scope;
const resources = ['./','index.html','auth-v54.css','app-v71.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-32.png'].map(file => new URL(file,scope).href);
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
 if(/\/(app-v55(-key)?\.js|auth-v54\.css)$/.test(request.url)){
  e.respondWith(caches.open(shell).then(async c=>(await c.match(request))||fetch(request)));return
 }
 e.respondWith(fetch(request,{cache:'no-cache'}).catch(async()=> (await caches.match(request))||Response.error()));
});
self.addEventListener('push',e=>{
 if(!e.data)return;
 const data=e.data.json().data;
 if(data?.kind!=='driver-request')return;
 const labels={join:'הרשמה חדשה',renew:'בקשת חידוש מנוי',idea:'הצעה לשיפור',bug:'דיווח על תקלה',soon:'מנוי עומד להסתיים',test:'התראת הבדיקה הגיעה למכשיר'};
 const body=(data.events||'').split(',').map(k=>labels[k]).filter(Boolean).join(' · ')||'בקשות גישה חדשות מחכות לאישור שלך';
 e.waitUntil(self.registration.showNotification('נהיגה נכונה',{body,icon:'./icon-192.png'}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(self.clients.openWindow(new URL('./#alerts',self.registration.scope).href));
});
