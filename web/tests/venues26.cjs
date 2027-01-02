const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=require('../server/headless.cjs')(false);
engine.run(`{
 const before=tide17.parcels[79].shop.brand;
 assert.equal(before,'Daybreak Market');
 activateVenues26();
 assert.equal(tide17.parcels[79].shop.brand,'Low Tide Barber');
 for(const venue of venues26){
  const lot=tide17.parcels[venue.id];
  assert(open17(lot.shop,0)&&open17(lot.shop,22));
  assert(doorAction18(lot,true));lot.slide=1;
  const room=room18(lot);
  assert(room.mesh.length&&room.mesh.every(Number.isFinite));
  for(let v=-2;v<lot.depth18*.63-1.3;v+=.2){
   const pos=coords18(lot,0,v);assert(!obstacle18(lot,pos.x,pos.z,.35),venue.name+' '+v)
  }
  const point=coords18(lot,0,lot.depth18*.63-1.2);
  assert(counter18(lot,point)&&indoor18(point)===lot);
  assert(signage19(lot).length)
 }
}`);
const {service26}=require('../server/services.cjs');
const owner={shop:1,cash:200,style:0,cut:0,nails:0,heat:2,cargo:0,runs:0};
service26(owner,'cut2',106);assert.equal(owner.cash,200);
service26(owner,'cut2',79);assert.equal(owner.cut,2);assert.equal(owner.cash,175);
service26(owner,'cut2',79);assert.equal(owner.cash,175);
service26(owner,'polish3',106);assert.equal(owner.nails,3);
service26(owner,'dispatch',112);assert.equal(owner.cargo,0);
service26(owner,'dispatch',140);assert.equal(owner.cargo,4);
service26(owner,'settle',140);assert.equal(owner.cargo,4);
service26(owner,'settle',112);assert.equal(owner.cash,268);assert.equal(owner.cargo,0);
service26(owner,'settle',112);assert.equal(owner.cash,268);
assert.equal(owner.heat,1);assert.equal(owner.runs,1);
console.log('PASS four venues, counter access, cosmetics, ownership, location and payout checks')
// Exercise the authority with a known bay, without exposing a warp command.
engine.context.crewWorld=engine.run(fs.readFileSync('server/world.js','utf8'));
engine.run(`{
 const lot=tide17.parcels[140],car=cars[0],guest={seat:1,id:11,step:0,gait:0};
 crewWorld.add(guest);assert(!crewWorld.canDetail(guest));
 Object.assign(guest,coords18(lot,0,lot.depth18*.63-1.2));
 assert(!crewWorld.canDetail(guest));
 Object.assign(car,coords18(lot,0,-6));assert(crewWorld.canDetail(guest));
 car.speed=2;assert(!crewWorld.canDetail(guest));car.speed=0;
 guest.car=car;assert(!crewWorld.canDetail(guest));guest.car=null;
 p=guest;
 const paint=()=>{vertices=[];drawRide(car);return vertices.filter((v,i)=>i%9===6&&v<0)};
 const dirty=paint();assert(dirty.length>0);assert.equal(crewWorld.snapshot(guest).car[9],32);
 crewWorld.act(guest,'detail');assert.equal(crewWorld.snapshot(guest).car[9],0);
 assert(!crewWorld.canDetail(guest));assert.notDeepEqual(dirty,paint());
}`);
console.log('PASS parking, occupancy and motion gates, wash and replicated paint change')
