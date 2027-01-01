// Run the browser game code in the same test environment as the story suite.
const {run}=require("../server/headless.cjs")();
run(`{
 $('walk18').onclick();assert.equal(prompt18(),'OPEN');
 const lot=doorway18();assert.equal(lot.shop.brand,'Coast Provisions');
 console.log('Terrain counts', ['hill','grove','farm'].map(k=>[k,landscape18.filter(q=>q.kind===k).length]));
 assert(highways18.length===11);assert(highways18.every(r=>r.features>0));
 console.log('Road scenery by long route',highways18.map(r=>r.features));
 assert(!interior&&!indoor18());const saved={x:p.x,z:p.z};
 interact();assert.equal(p.x,saved.x);assert.equal(p.z,saved.z);assert(!interior);
 stepDoors18(.1);assert(worldSolid(p,lot.fx,lot.fz));
 stepDoors18(.4);assert(!worldSolid(p,lot.fx,lot.fz));
 keys.w=true;
 for(let i=0;i<74;i++)update(1/30);
 assert.equal(indoor18(),lot);assert(!interior);
 for(let i=0;i<105;i++)update(1/30);
 keys.w=false;assert(counter18(lot),'reached counter by walking');
 const before=wallet;interact();$('indoorSnack').onclick();assert.equal(wallet,before-12);
 closePanel();save(true);const savedZ=p.z;p.z=0;load();assert.equal(p.z,savedZ);assert.equal(indoor18(),lot);
 day=23.9999;update(1/30);assert(day<.001);assert(lightRig10(0,0).lamps>lightRig10(12,0).lamps);
 day=18.4;for(let i=0;i<3;i++){graphics=i?'LOW':'HIGH';lot.slide=i%2;render()}
 lot.open18=true;lot.slide=1;
 keys.s=true;for(let i=0;i<190;i++)update(1/30);
 keys.s=false;
 console.log('Return to street',p.x,p.z,'buddy',chars[1-active].x,chars[1-active].z);
 assert(!indoor18(),'exit with companion');
 lot.open18=false;lot.slide=0;moving18.clear();
 const late=tide17.parcels.find(q=>q.shop?.opens===5);
 day=0;Object.assign(p,coords18(late,0,-2));
 assert(!doorAction18(late,true));
 Object.assign(p,coords18(late,0,2));
 assert(doorAction18(late,true));stepDoors18(.5);
 Object.assign(p,coords18(late,0,.05));assert(!doorAction18(late,false));assert(late.open18);
 console.log('PASS controlled walking, shop, purchase, clock, save, closing safety and exit after hours');
 const sample=new Set();let count=0;
 for(const q of tide17.parcels){
  const front=coords18(q,0,-1.6);Object.assign(p,front);
  assert.equal(doorway18(),q,'wrong entrance '+q.id);
  q.slide=0;assert(worldSolid(p,q.fx,q.fz));
  q.slide=1;
  for(const depth of [-1.4,-.45,-.2,0,.2,.45,1.5,2.5,3.1]){
   const v=coords18(q,0,depth);
   assert(!worldSolid(p,v.x,v.z),'blocked threshold '+q.id+' at '+depth)
  }
  const side=coords18(q,1.8,0);assert(worldSolid(p,side.x,side.z));
  assert(worldSolid(cars[0],q.fx,q.fz));
  if(q.shop){
   const v=coords18(q,0,q.depth18*.63-1.43);
   assert(!worldSolid(p,v.x,v.z),'counter '+q.id);
   assert(counter18(q,v))
  }
  const type=q.style+q.axis+q.side+(q.shop?.kind||'');
  if(!sample.has(type)){
   assert(room18(q).mesh.every(Number.isFinite));sample.add(type)
  }
  q.slide=0;count++;
  if(!(count%1000))console.log('Doors checked',count)
 }
 assert(rooms18.size<=10);
 console.log('PASS all',count,'entrances, commercial counters and',sample.size,'mesh samples. Room cache',rooms18.size);
}`);
