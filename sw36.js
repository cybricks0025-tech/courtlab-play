const cacheName='courtlab-361'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(['./index.html','./game.webmanifest','./192.png','./512.png'])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 if(e.request.mode==='navigate'){
  const live=fetch(e.request,{cache:'no-cache'})
  e.waitUntil(live.then(async response=>{
   if(response.ok&&response.headers.get('Content-Type')?.includes('text/html')){
    const copy=response.clone()
    await (await caches.open(cacheName)).put('./index.html',copy)
   }
  }).catch(()=>{}))
  e.respondWith(live.then(async r=>r.ok?r:(await caches.match('./index.html',{cacheName}))||r).catch(()=>caches.match('./index.html',{cacheName})))
 }else if(/\/(192.png|512.png|game.webmanifest)$/.test(url.pathname)){
  e.respondWith(caches.match(e.request,{cacheName}).then(r=>r||fetch(e.request)))
 }
})
