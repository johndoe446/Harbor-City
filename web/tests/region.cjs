const {run}=require('../server/headless.cjs')();
const hash=require('node:crypto').createHash('sha256').update(run("JSON.stringify(tide17.parcels.slice(0,6152).map(q=>[q.id,q.x,q.z,q.w,q.d,q.style,q.shop?.name]))")).digest('hex');
console.log(hash);
if(process.argv.includes('--old'))process.exit();
require('node:assert').equal(hash,'7a53202b2176df844a1383bdfc614c550d10b12d9ac9463db4cf7e7b4f0eb48e');
run(`{
 const seen=new Set(),todo=[nearestJunction(p)];
 for(const n of todo)if(!seen.has(n)){seen.add(n);for(const e of n.links)todo.push(e.node)}
 console.log(seen.size,roadNodes.size,tide17.counts,COAST.fields.length,COAST.extra.length);
 assert.equal(seen.size,roadNodes.size);let bad=new Set();
 for(const [pts,w] of COAST.extra)for(let j=1;j<pts.length;j++){
 const [x,z]=pts[j-1],[a,b]=pts[j],n=Math.ceil(Math.hypot(a-x,b-z)/3);
 for(let i=0;i<=n;i++){
  const u=x+(a-x)*i/n,v=z+(b-z)*i/n;
  assert(regionSurface(u,v));
  for(let q of coastIndex.get(cellCode(u,v))?.blocks||[])if(Math.hypot(Math.max(0,Math.abs(q.x-u)-q.w/2),Math.max(0,Math.abs(q.z-v)-q.d/2))<w/2+1)bad.add([x,z,a,b,q.x,q.z].join(','))
 }}
 console.log([...bad].slice(0,8));assert.equal(bad.size,0);
 for(let [x,z] of [[408,-1050],[-2730,-3890],[-4760,-3760],[-4200,3660]])assert(gpsPath(p,{x,z}).length>3)
}`)
