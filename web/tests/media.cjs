const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},url='https://test.invalid/city-ambience.m4a',cache=new Map();
const track=fs.readFileSync('dist/city-ambience.m4a');
let requests=0;
const env={URL,Response,self:{location:new URL('https://test.invalid/sw.js'),addEventListener:(name,cb)=>events[name]=cb},
 caches:{open:async()=>({match:async k=>cache.get(k)?.clone(),put:async(k,v)=>cache.set(k,v)})},
 fetch:async()=>{requests++;return new Response(track,{headers:{'Content-Type':'audio/mp4'}})}};
vm.runInNewContext(fs.readFileSync('dist/sw.js','utf8'),env);
const clip=Range=>new Promise(resolve=>events.fetch({request:new Request(url,{headers:{Range}}),respondWith:resolve}));
(async()=>{
 for(const r of [[0,1],[2,2000],[130,track.length-1]]){
  let a=await clip('bytes='+r[0]+'-'+r[1]);
  assert.equal(a.status,206);
  assert.deepEqual(Buffer.from(await a.arrayBuffer()),track.subarray(r[0],r[1]+1))
 }
 assert.equal((await clip('bytes='+track.length+'-')).status,416);
 assert.equal(requests,1);
 console.log('PASS audio range slicing, offline reuse and bounds')
})().catch(e=>{console.error(e);process.exitCode=1});
