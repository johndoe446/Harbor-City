const {run}=require('../server/headless.cjs')();
run(`{
 const q=spawnCar(23,5,0,'#bb4326','sedan');
 p.car=q;
 Object.assign(q,{gear13:3,rpm13:4100,speed:22,steer:.3,fuel:43});
 const mesh=()=>{vertices=[];drawCockpit(960,540);assert(vertices.every(Number.isFinite));return new Float32Array(vertices)};
 let a=mesh();
 for(const [k,val] of Object.entries({speed:40,gear13:5,rpm13:6600,fuel:10,steer:-.8})){
  q[k]=val;let b=mesh();assert(a.length!==b.length||a.some((x,i)=>x!==b[i]),k+' must change dashboard geometry');a=b
 }
 q.speed=-6;assert.equal(instruments27(q).gear,'R');
 assert.equal(instruments27(q).mph,13);
 for(let id of [150,152]){assignModel(q,id);assert(mesh().length>300)}
 console.log('PASS instruments, steering, reverse, bike and boat')
}`)
