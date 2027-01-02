// Production bootstrap. Each yield allows the browser to paint the next task.
const bootNode25=id=>document.getElementById(id);
async function stage25(step,label){
 bootNode25('phase25').textContent=label;
 bootNode25('meter25').value=step;
 bootNode25('tip26').textContent=step<4?'Open the map and tap a road to set a destination.':'Story mode • Pause to frame a photo and save it as a PNG.';
 await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
}
async function bytes25(key,size,generate){
 let cache;
 try{
  if(location.protocol==='https:'&&typeof caches!=='undefined'){
   cache=await caches.open('harbor-city-v27-2');
   const hit=await cache.match(key);
   if(hit){const bytes=await hit.arrayBuffer();if(bytes.byteLength===size)return new Uint8Array(bytes)}
  }
 }catch{}
 const data=generate();
 if(data.byteLength!==size)throw Error("Unexpected texture length");
 if(cache)try{await cache.put(key,new Response(data))}catch{}
 return data
}
function failed25(error){
 bootNode25('phase25').textContent=error?.message==='WebGL unavailable'?'WebGL unavailable. Open in a WebGL browser.':'Startup interrupted. Reload or check your connection.';
 bootNode25('retry25').hidden=false;
 console.error(error)
}
