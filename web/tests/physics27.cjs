const {run}=require('../server/headless.cjs')();
run(`{
 const a=people[0];a.stumble=3;a.x=p.x;a.z=p.z;fall9(a,.46,19);
 let rig=fallen9.get(a);assert.equal(rig.joints.length,17);
 for(let i=0;i<100;i++)tickFalls9(1/60);
 for(let j of rig.joints)assert(j.y>=rig.floor+j.r-.0001);
 for(const [i,k,l,lo] of rig.links){
 const u=rig.joints[i],v=rig.joints[k],d=Math.hypot(u.x-v.x,u.y-v.y,u.z-v.z);
 assert(d<=l+.04&&d>=lo-.04,'constraint '+i+'/'+k+' '+d)
 }
 vertices=[];drawFall9(a);assert(vertices.length&&vertices.every(Number.isFinite));
 a.stumble=0;tickFalls9(.01);assert(!fallen9.has(a));
 const cells=cells27(17);assert.equal(cells.length,17);
 let area=0;
 for(const poly of cells)poly.forEach(([x,y],i)=>{let [u,v]=poly[(i+1)%poly.length];area+=(x*v-y*u)/2});
 assert(Math.abs(area-1)<1e-6);
 const q=spawnCar(p.x,p.z,0,'#dd4422','sedan');assignModel(q,1);
 fracture27(q,2,25);assert(shards27.length>5);
 for(let i=0;i<100;i++)fracture27(q,i%4,24);
 assert(shards27.length<=96);stepDamage22(.04);vertices=[];drawDamage22();assert(vertices.length&&vertices.every(Number.isFinite));
 for(let i=0;i<180;i++)stepDamage22(1/60);
 assert(!shards27.length);
 console.log('PASS joint limits, recovery, cell coverage, finite shards and cleanup')
}`)
