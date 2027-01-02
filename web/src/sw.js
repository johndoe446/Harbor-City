'use strict';
const CACHE='harbor-city-v27-2';
const ASSETS=[];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(x=>x.startsWith('harbor-city-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;const url=new URL(e.request.url);if(/\/(?:city-ambience|engine-loop|crosswind-radio)\.m4a$/.test(url.pathname)){
 e.respondWith(sound17(e.request).catch(()=>fetch(e.request)));return
}
if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}if(!ASSETS.some(a=>new URL(a,self.location.href).pathname===url.pathname))return;e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(response=>{if(response.ok){let copy=response.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return response})))});

// Load individual clips once on demand. Media players may request partial
// ranges, so store full responses and cut byte slices from that copy.
async function sound17(req){
 const cache=await caches.open(CACHE);
 let data=await cache.match(req.url);
 if(!data){
  data=await fetch(req.url);
  if(data.status!==200||data.redirected)return data;
  await cache.put(req.url,data.clone()).catch(()=>{})
 }
 const range=req.headers.get('Range');
 if(!range)return data;
 const m=/^bytes=(\d+)-(\d*)$/i.exec(range);
 if(!m)return fetch(req);
 const bytes=await data.arrayBuffer(),n=bytes.byteLength;
 const a=Number(m[1]),b=Math.min(n-1,Number(m[2]||n-1));
 if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(bytes.slice(a,b+1),{status:206,headers:{'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':String(b-a+1),'Accept-Ranges':'bytes','Content-Type':'audio/mp4'}})
}
