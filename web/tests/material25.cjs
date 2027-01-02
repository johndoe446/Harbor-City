const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({Math,Float32Array,Float64Array,Uint8Array,Uint32Array});
vm.runInContext(fs.readFileSync('src/optics.js','utf8'),ctx);
for(const side of [128,256,512]){
 const t=performance.now(),surface=ctx.maps9(side),sky=ctx.panorama9(side*2);
 const ms=performance.now()-t;
 assert.equal(surface.length,side*side*4);
 assert.equal(sky.length,side*side*8);
 assert.deepEqual(surface,ctx.maps9(side));
 assert(surface.some((v,i)=>i%4===3&&v<240));
 assert(sky.some((v,i)=>i%4===3&&v>50));
 console.log({side,bytes:surface.length+sky.length,generationMs:Math.round(ms)})
}
