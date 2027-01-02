// Loaded in the engine context once. No network input is evaluated.
(()=>{
 activateVenues26();
 people=[];cars=[];cops=[];chars.length=0;
 playing=true;paused=false;escort=false;day=18.4;
 const hub=tide17.parcels[108],dest=tide17.parcels[109];
 const van=spawnCar(27,8,PI/2,'#ffab49','sedan');
 van.grime26=.32;
 function canDetail(q){
  const lot=tide17.parcels[140];
  return at(q,lot)&&!q.car&&!chars.some(c=>c.car)&&Math.abs(van.speed)<.25&&van.grime26>.02&&Math.hypot(van.x-lot.fx,van.z-lot.fz)<20
 }
 const block=tide17.streets.find(r=>r.venues.some(a=>a.lot===hub));
 for(let i=0;i<4;i++){
  const q=resident17(block,i);if(q)people.push(q)
 }
 const reset=q=>{q.car=null;Object.assign(q,coords18(hub,([0,-1,1,-2,2][q.seat%5])*1.26,-3.1-Math.floor(q.seat/5)*1.1),{a:0})};
 function add(q){
  reset(q);
  for(let i=0;i<25&&bodyBlock(q,q.x,q.z);i++){q.x=23+(i%7)*1.27;q.z=14-Math.floor(i/7)*1.13}
  chars.push(q)
 }
 function drop(q){
  if(van.owner===q){van.owner=null;van.speed=0}
  chars.splice(chars.indexOf(q),1)
 }
 function act(q,action){
  p=q;
  if(['coupe','truck','sport','rally','touring','executive'].includes(action)){
   if(chars.some(c=>c.car)||Math.abs(van.speed)>1||Math.hypot(van.x-27,van.z-8)>2||dist(q,hub)>24)return 'Return the empty car to the pickup bay first';
   assignModel(van,{coupe:154,truck:155,sport:156,rally:157,touring:158,executive:159}[action]);
   return modelFor(van).name+' · Crew bay'
  }
  if(action==='return'){
   if(van.owner===q){van.owner=null;van.speed=0}
   reset(q);return 'Returned to Coast Provisions'
  }
  if(action==='detail'&&canDetail(q)){van.grime26=0;return 'Blue Fin · Crew car washed'}
  if(action==='repair'){
   van.fuel=Math.min(100,van.fuel+40);healDamage22(van,30);
   return 'Crew car serviced'
  }
  if(action==='recover'){
   if(chars.some(c=>c.car)||Math.abs(van.speed)>1||dist(q,hub)>24)return 'Call at Coast Provisions with the car empty and stopped';
   if(chars.some(c=>Math.hypot(c.x-27,c.z-8)<3))return 'Clear the pickup bay';
   Object.assign(van,{x:27,z:8,a:PI/2,speed:0,slip:0,steer:0,yaw13:0});
   return 'Car returned to the pickup bay'
  }
  if(action==='ride'){
   if(Math.abs(van.speed)>1)return 'Stop the car first';
   if(q.car){
    if(!leaveCar(q,van))return 'No space to exit';
    if(van.owner===q)van.owner=null;
    return 'On foot'
   }
   if(dist(q,van)>6||indoor18(q))return 'Move closer to the crew car';
   if(chars.filter(v=>v.car).length>=4)return 'Car is full';
   q.car=van;if(!van.owner)van.owner=q;
   return van.owner===q?'Driver':'Passenger'
  }
  if(action==='door'){
   const d=doorway18(q);
   if(!d)return 'Move to an entrance';
   if(!doorAction18(d,!d.open18))return d.shop&&!open17(d.shop)?'Shop closed':'Clear the doorway';
   return d.open18?'Door open':'Door closed'
  }
  if(action==='wave'){q.wave=elapsed+2;return 'Waved to the crew'}
  return ''
 }
 function at(q,lot){return indoor18(q)===lot&&counter18(lot,q)}
 function tick(dt){
  elapsed+=dt;day=(day+dt*.02)%24;
  weather=['CLEAR','OVERCAST','RAIN','CLEAR','STORM','CLEAR'][Math.floor(elapsed/150)%6];
  stepDoors18(dt);beginBodies();
  for(const q of chars){
   p=q;let [up,left,yaw,run]=q.input;
   if(q.car){
    if(van.owner===q)drivePhysics(van,up,left,run,dt);
    continue
   }
   const n=Math.hypot(up,left),scale=(run?5.85:2.54)*dt/Math.max(1,n);
   let dx=Math.sin(yaw)*up+Math.cos(yaw)*left,dz=Math.cos(yaw)*up-Math.sin(yaw)*left;
   const x=q.x,z=q.z;
   if(n>.08){q.a+=wrap(Math.atan2(dx,dz)-q.a)*.5;moveEntity(q,dx*scale,dz*scale)}
   const d=Math.hypot(q.x-x,q.z-z);
   q.gait=lerp(q.gait,d>.001?1:0,.32);q.step+=d*(run?2.85:4.34)
  }
  van.grime26=Math.min(1,van.grime26+Math.abs(van.speed)*dt*(weather==='RAIN'||weather==='STORM'?1/520:1/1100));
  for(const q of chars)if(q.car){q.x=van.x;q.z=van.z;q.a=van.a}
  p=chars[0];
  for(const q of people){
   const x=q.x,z=q.z;npcStep(q,dt);q.gait=Math.hypot(q.x-x,q.z-z)>.001?1:0
  }
  endBodies();
 }
 const pose=q=>[q.id,+q.x.toFixed(3),+q.z.toFixed(3),+q.a.toFixed(3),+(q.step%TAU).toFixed(2),+q.gait.toFixed(2),q.shirt,q.skin,!!q.car,q.wave>elapsed,q.name,q.style||0,q.cut||0,q.nails||0];
 function snapshot(q){
  const car=[van.x,van.z,van.a,van.speed,van.damage,van.fuel,van.owner?.id||0,van.modelId,zones22(van),Math.round(100*van.grime26),Math.round(van.rpm13||850),van.gear13||1,Math.round((van.steer||0)*100)];
  return {tick:Math.round(elapsed*30),day,weather,car,
   players:chars.map(pose),locals:people.filter(v=>dist(v,q)<105).map(pose),
   doors:[...moving18].filter(d=>dist(d,q)<110).map(d=>[d.id,d.open18,+d.slide.toFixed(2)])}
 }
 return {canDetail,venue:q=>{const lot=indoor18(q);return lot?.venue26&&counter18(lot,q)&&!q.car?lot.id:null},add,drop,tick,act,snapshot,service:q=>dist(q,van)<5&&Math.abs(van.speed)<1&&(van.fuel<99||van.damage>0),pickup:q=>at(q,hub),delivery:q=>at(q,dest),counter:q=>{const lot=indoor18(q);return !!lot?.shop&&open17(lot.shop)&&counter18(lot,q)}}
})()
