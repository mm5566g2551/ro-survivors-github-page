// Cache only public static game artwork; never cache HTML, authentication or saves.
const CACHE='ro-public-art-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);
 if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname+'assets/')||u.search||! /\.(png|webp|jpg|jpeg|gif|ogg|mp3|wav)$/i.test(u.pathname))return;
 e.respondWith((async()=>{
  let c;try{c=await caches.open(CACHE);const hit=await c.match(r);if(hit)return hit}catch{}
  const response=await fetch(r);
  if(c&&response.ok&&response.type==='basic'){try{await c.put(r,response.clone())}catch{}}
  return response;
 })());
});
