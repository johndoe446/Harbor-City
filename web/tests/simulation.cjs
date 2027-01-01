const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {context,el,data}=require(process.cwd()+'/server/headless.cjs')();
function test(code){return vm.runInContext(code,context)}
console.log(test('JSON.stringify(gasStations.map(s=>({name:s.name,blocked:blocked(s.x,s.z,1.5),road:Math.round(Math.min(...roadPaths.map(r=>roadDistance(s.x,s.z,r.points))))})))'));
console.log(test('JSON.stringify(sideActivities.map(a=>({id:a.id,points:a.points.map(t=>({x:t.x,z:t.z,land:onLand(t.x,t.z),blocked:blocked(t.x,t.z,.7)}))})))'));
test(`assert.equal(gasStations.length,9);assert.equal(sideActivities.length,14);for(let s of gasStations){assert.ok(onLand(s.x,s.z,2),'fuel station land '+s.id);assert.ok(!blocked(s.x,s.z,1.5),'fuel station blocked '+s.id)}`);
test(`playing=true;paused=false;let s=gasStations[0],q=spawnCar(s.x,s.z,0,'#cccccc','coupe');p.car=q;p.x=q.x;p.z=q.z;q.fuel=40;wallet=500;let old=wallet;assert.ok(refuel(s,5));assert.ok(q.fuel>75);assert.equal(old-wallet,17);q.speed=4;assert.equal(refuel(s,1),false);q.speed=0;wallet=0;assert.equal(refuel(s,1),false);wallet=500;assert.ok(refuel(s,100));assert.equal(q.fuel,100);p.car=null;`);
test(`missionStage=0;heat=0;assert.ok(startSide('roadside'));for(let i=0;i<3;i++){let t=sideTarget();p.x=t.x;p.z=t.z;assert.ok(sideInteract())}assert.equal(sideJob,null);assert.equal(sideStats.roadside,1);assert.ok(startSide('recovery'));let truck=sideJob.recoveryCar;p.x=truck.x;p.z=truck.z;p.car=truck;updateSide();assert.equal(sideJob.index,1);let t=sideTarget();p.x=t.x;p.z=t.z;truck.x=t.x;truck.z=t.z;truck.speed=0;updateSide();assert.equal(sideJob,null);assert.equal(sideStats.recovery,1);p.car=null;assert.ok(startSide('medical'));for(let i=0;i<2;i++){let t=sideTarget();p.x=t.x;p.z=t.z;assert.ok(sideInteract())}assert.equal(sideStats.medical,1);save(true);assert.equal(JSON.parse(localStorage.getItem('harbor-city-save')).living.sideStats.medical,1);`);
test(`mapFilter='fuel';assert.equal(mapPoints().length,9);mapFilter='side';assert.equal(mapPoints().length,14);mapFilter='all';assert.ok(mapPoints().length>=29);openPanel('map');assert.ok($('panelContent').innerHTML.includes('Fuel'));closePanel();selectedService=gasStations[0];openPanel('service');assert.ok($('panelContent').innerHTML.includes('Unleaded'));closePanel();startSide('fishing');let f=sideTarget();p.x=f.x;p.z=f.z;assert.ok(sideInteract());assert.equal(modalMode,'fish');closePanel();endSide(true);`);
console.log('Simulation checks passed: world, gas, recovery, errands, timed job, persistence, map, fishing UI.');

test(`playing=true;paused=false;cameraMode='THIRD';switchCamera();assert.equal(cameraMode,'FIRST');assert.ok(firstPerson());assert.equal(currentEquipment().id,'sidearm');cycleEquipment();assert.equal(currentEquipment().id,'sport');cycleEquipment();assert.equal(currentEquipment().id,'none');cycleEquipment();assert.equal(currentEquipment().id,'sidearm');switchCamera();assert.equal(cameraMode,'THIRD');assert.equal(FRAME_TARGET,60);assert.equal(frameGate(8.33,0),false);assert.equal(frameGate(16.67,0),true);graphics='ULTRA';assert.ok(renderBudget().pixels>1500000);save(true);assert.equal(JSON.parse(localStorage.getItem('harbor-city-save')).living.visual.cameraMode,'THIRD');render();cameraMode='FIRST';render();cameraMode='THIRD';`);
console.log('Visual checks passed: both camera modes, prop selection, render budget, cap and persistent settings.');
test(`assert.ok(REGION.area/2589988.11>=20);assert.ok(!onLand(-6100,1070));assert.ok(onLand(-1700,30));assert.ok(!onLand(-9300,-4400));assert.equal(regionTowns.length,6);assert.equal(story.length,33);assert.ok(gpsPath({x:0,z:0},{x:-7700,z:30}).length>5);for(let t of regionTowns){assert.ok(!blocked(t.x,t.z,1));assert.ok(!blocked(t.x+11,t.z+17,.65))}for(let s of story){assert.ok(onLand(s.x,s.z));for(let t of s.steps)assert.ok(!blocked(t.x,t.z,.5),'story location '+s.title)}`);
console.log('Regional checks passed: 23.6 mi² measured land, six towns, connected highway route, 33 chapters and accessible objective locations.');
test(`playing=true;paused=false;clearPolice();missionIndex=0;missionStage=0;wallet=5000;p.car=null;p.x=80;p.z=80;chars[1-active].car=null;chars[1-active].x=81;chars[1-active].z=80;escort=true;let cafe=places.find(q=>q.id==='cafe');enterInterior(cafe);assert.equal(interior.place.id,'cafe');assert.ok(onLand(p.x,p.z));assert.equal(roomHint(),'EXIT');assert.equal(nearInteraction(),'EXIT');assert.ok(blocked(interior.room.x+11.5,interior.room.z,.4));save(true);let saved=JSON.parse(localStorage.getItem('harbor-city-save'));assert.equal(saved.chars[active].x,80);assert.equal(saved.chars[active].z,80);keys.w=true;for(let i=0;i<15;i++)update(.033);keys={};assert.ok(interior);exitInterior();assert.equal(interior,null);assert.equal(p.x,80);assert.equal(p.z,80);assert.ok(dist(p,chars[1-active])<3);`);
test(`missionIndex=6;gen.choice=null;assert.ok(choosePath('public'));assert.equal(story[6].title,'The Public Record');assert.equal(story[6].steps[1].z,-2300);save(true);let state=JSON.parse(localStorage.getItem('harbor-city-save'));assert.equal(state.generation.choice,'public');gen.choice=null;genLoad(state);assert.equal(gen.choice,'public');assert.equal(story[6].title,'The Public Record');gen.outfits[active]='night';applyOutfits();assert.equal(p.shirt,generationOutfits[4].colors[active][0]);`);
test(`missionIndex=8;missionStage=0;wallet=5000;clearPolice();p.car=null;encounter={x:p.x,z:p.z,reward:130,name:'Test',expires:elapsed+10};let w=wallet;assert.ok(collectEncounter());assert.equal(wallet,w+130);assert.equal(encounter,null);genTravel(regionTowns[0]);assert.ok(dist(p,regionTowns[0])<30);assert.ok(dist(p,chars[1-active])<3);assert.equal(district(),'OAKRIDGE');save(true);load();assert.equal(district(),'OAKRIDGE');assert.equal(gen.choice,'public');`);
test(`{let q=spawnCar(-1800,-5,PI/2,'#eeeeee','sedan');p.car=q;q.owner=p;weather='CLEAR';drivePhysics(q,1,0,false,.1);assert.ok(q.speed>0);let speed=q.speed;drivePhysics(q,0,0,true,.1);assert.ok(q.speed<speed);beginBodies();assert.ok(nearbyBodies(q,q.x,q.z,7).every(o=>o!==q));endBodies();p.car=null;render();}`);
console.log('Generation checks passed: interior walls, entry and exit, save from interior, branching route, outfit persistence, encounter payout, transport, regional save/load, acceleration and braking.');
test(`{
 let seen=new Set(),queue=[nearestJunction(p)];
 for(let n of queue)if(!seen.has(n)){seen.add(n);for(let l of n.links)queue.push(l.node)}
 assert.equal(seen.size,roadNodes.size);assert.ok(urbanBlocks.length>1000);
 assert.ok(COAST.land.reduce((a,r)=>a+r[2]*r[3],0)>20*2589988.11);
 for(const [pts] of COAST.roads)for(let [x,z] of pts)assert.ok(!blocked(x,z,1.5),'clear road '+x+','+z);
 for(let r of regionTowns)assert.ok(gpsPath({x:0,z:0},r).length>5);
 p.x=-6100;p.z=1070;separateOnLoad11();assert.ok(!blocked(p.x,p.z,.37));
 openPanel('map');setAtlasPin(atlasPOI[0]);assert.ok(atlasRoute.len>1000);$('clearWaypoint').onclick();
 console.log('Coast passed',seen.size,urbanBlocks.length,COAST.area);
}`);
test(`{
 assert.equal(fleet.length,150);assert.equal(new Set(fleet.map(m=>m.name)).size,150);
 assert.equal(new Set(fleet.map(m=>[m.l,m.w,m.h].join())).size,150);
 for(let m of allRides){let mesh=mesh9(m,m.paint,'silver',0,0,true);assert.ok(mesh.length>900&&mesh.length%27===0&&mesh.every(Number.isFinite),m.name)}
 assert.equal(maps9().length,65536);assert.ok(panorama9().some(x=>x>240));
 scene=null;missionIndex=8;missionStage=0;clearPolice();p.car=null;sideJob=null;escort=true;playing=true;paused=false;wallet=30000;
 assert.ok(dispatch9(7,false,'#113355','dark'));assert.equal(p.car.modelId,7);assert.ok(garage9[7]);enterExit();assert.ok(!p.car);
 save(true);load();assert.equal(personalRide.modelId,7);assert.equal(personalRide.col,'#113355');
 assert.ok(dispatch9(150,true,'#113355','dark'));assert.equal(p.car.kind,'bike');enterExit();
 assert.ok(dispatch9(152,true,'#113355','dark'));assert.equal(p.car.kind,'boat');assert.ok(!worldSolid(p.car,p.x,p.z));drivePhysics(p.car,1,0,false,.08);assert.ok(p.car.speed>0);enterExit();assert.ok(!p.car);assert.ok(onLand(p.x,p.z));
 for(let j of story.slice(8))if(j.options){for(let n of [0,1]){plan9(j,n);for(let q of j.steps)assert.ok(!blocked(q.x,q.z,.5),j.title)}}
 for(let i=8;i<33;i++){
 missionIndex=i;missionStage=0;clearPolice();p.car=null;missionStart();if(modalMode==='heist9')heist9(0);assert.ok(scene);endScene();
 for(let tries=0;tries<8&&missionIndex===i;tries++){
 let t=target();p.x=t.x;p.z=t.z;chars[1-active].x=p.x;chars[1-active].z=p.z;clearPolice();
 p.car=step().type==='recover'?missionCar:step().type==='drive'?missionCar||cars[1]:null;
 missionUpdate();while(scene)endScene()
 }
 assert.equal(missionIndex,i+1,story[i].title)
 }
 console.log('PASS 150 distinct cars, four other rides, finite geometry, garage save, land and marine tests, both heist paths accessible, chapters 9–33 progression.');
}`);
test(`{
 missionIndex=33;heat=0;clearPolice();paused=false;playing=true;scene=null;missionStage=0;p.car=null;
 p.x=3;p.z=24;p.a=0;wallet=9000;assert.ok(dispatch9(0,false,paints[1],'silver'));
 let q=p.car;assert.equal(q.modelId,0);let patrol=cops[0];patrol.state='PATROL';patrol.x=p.x+2;patrol.z=p.z;grace9=-1;q.speed=26;stop9(1/30);assert.ok(ticket9);q.speed=0;stop9(1/30);assert.equal(modalMode,'ticket9');let cash=wallet;payTicket9(false);assert.ok(wallet<cash);assert.equal(heat,0);
 kickPolice(5);stop9(.03);assert.ok(air9);drawPolice9();clearPolice();stop9(.03);assert.ok(!air9);
 weather='STORM';stepFX9(.1);assert.ok(flash9>0);q.steer=.5;q.rot9=1.2;vertices=[];drawRide(q);assert.ok(vertices.every(Number.isFinite));render();enterExit();assert.ok(!p.car);
 selectedService=places.find(q=>q.kind==='hospital');p.health=54;openPanel('service');$('care9').onclick();assert.equal(p.health,100);
 loadout[active]='sidearm';let id=magazine9();clip9[id]=1;lastShot=-10;fire9();assert.ok(loading9);elapsed+=2;afterTick9(.03);assert.equal(clip9[id],capacity9());
 let person=people[0];person.x=p.x;person.z=p.z;person.stumble=2;fall9(person,1.1);tickFalls9(.03);assert.ok(fallen9.has(person));vertices=[];drawFall9(person);assert.ok(vertices.every(Number.isFinite));
 console.log('PASS traffic stop, ticket, air response, storm, wheel transform, treatment, reload, ragdoll.');
}`);

test(`{
 for(let hr=0;hr<=24;hr+=.25)for(let cover of [0,.14,.28,.36]){
  let r=lightRig10(hr,cover);
  for(let value of Object.values(r).flat())assert.ok(Number.isFinite(value));
  assert.ok(Math.abs(Math.hypot(...r.sun)-1)<.00001);
  assert.ok(r.lamps>=0&&r.lamps<=1);
 }
 assert.equal(lightRig10(12,0).lamps,0);
 assert.equal(lightRig10(0,0).lamps,1);
 assert.ok(lightRig10(17.36,0).gold>.75);
 let before=day;
 look10=0;openPanel('settings');
 for(let i=1;i<=5;i++){
  $('lighting10').onclick();assert.equal(look10,i%5);assert.equal(day,before);
  assert.equal(JSON.parse(localStorage.getItem('harbor-city-save')).look10,i%5);
  if(i===2){look10=0;load();assert.equal(look10,2)}
  graphics=i%2?'HIGH':'LOW';weather=i===3?'RAIN':'CLEAR';render()
 }
 closePanel();
 console.log('PASS lighting presets, render clock independence, persistence, weather, and low/high rendering.');
}`);
test(`{
 let first=cars.find(c=>!c.owner&&c.kind!=='boat'&&!c.ai);p.car=null;p.x=first.x;p.z=first.z;
 separateOnLoad11();assert.ok(contactDepth(p,first)<=.001);
 for(let [x,z] of [[10,10],[-1250,34],[-4000,122],[-7800,50],[5,2]]){
  streamCoast(x,z,245);
  for(let q of scenery.values())if(Math.hypot(q.x-x,q.z-z)<405)assert.ok(q.buffer);
  assert.ok(loadedSectors.size<105);
  for(let q of loadedSectors.values())assert.ok(q.buffer&&q.count%3===0)
 }
 console.log('PASS sector residency, unloading, return trip and occupant separation.');
}`);
test(`{
 let empty=bakeProbes12(0,0,[]),hit=bakeProbes12(0,0,[{x:9,z:0,w:7,d:30,h:18,col:'#ff4524'}]),i=(48*96+48)*4;
 assert.equal(empty.bounce[i+3],255);assert.ok(hit.bounce[i+3]<255&&hit.bounce[i]>hit.bounce[i+2]);
 let m=mesh9(fleet[0],'#440099','silver',0,0,true),paint=false,trim=false;
 for(let j=6;j<m.length;j+=9){if(m[j]<0)paint=true;else trim=true}
 assert.ok(paint&&trim);
 for(let [mode,sky] of [['ULTRA','RAIN'],['HIGH','STORM'],['LOW','CLEAR']]){
  qualityScale=1;graphics=mode;weather=sky;render();assert.ok(vertices.every(Number.isFinite))
 }
 console.log('PASS sky occlusion, colored bounce, paint tagging, weather render paths.');
}`);
test(`{
 let g=graphics,r=qualityScale,t=day;
 paused=false;playing=true;openPanel('pause');photo12();
 assert.equal(modalMode,'photo');assert.equal(day,t);assert.equal(graphics,g);assert.equal(qualityScale,r);
 closePanel();assert.ok(!paused);console.log('PASS photo mode restores graphics and gameplay.')
}`);
test(`{
 let dt=1/60,probe=(speed=0)=>({speed,x:0,z:40,a:0,damage:0,fuel:100});
 function stop(wet,hard){let q=probe(20),d=0;for(let i=0;i<450&&q.speed;i++){forces13(q,fleet[0],0,0,true,dt,wet,hard,0);d+=q.speed*dt}assert.equal(q.speed,0);return d}
 const dry=stop(false,true),rain=stop(true,true),dirt=stop(false,false);assert.ok(dry<rain&&dry<dirt);
 let reverse=probe();for(let i=0;i<90;i++)forces13(reverse,fleet[1],-1,0,false,dt,false,true,0);
 assert.ok(reverse.speed<0&&reverse.speed>=-9);
 for(let m of allRides){
  let car=probe();for(let k=0;k<180;k++){
   let yaw=forces13(car,m,1,.45,false,dt,k>90,true,0);assert.ok(Number.isFinite(yaw)&&Number.isFinite(car.roll))
  }
  assert.ok(car.speed>0&&car.speed<=m.max&&car.rpm13>800)
 }
 let a=probe(14),b=probe(14);for(let i=0;i<40;i++){forces13(a,fleet[0],0,1,false,dt,false,true,0);forces13(b,fleet[0],0,1,false,dt,true,true,0)}
 assert.ok(a.yaw13>b.yaw13);assert.ok(paved13(0,50));
 let q=spawnCar(0,39,0,'#cbeefa','sedan',true);q.speed=11;
 let pedestrian={x:.2,z:46,a:0,step:0,waitUntil:0};beginBodies();indexBody(pedestrian);
 assert.ok(avoid13(pedestrian,.05));assert.ok(pedestrian.x>.2);traffic13(q,14,dt);assert.ok(q.braking13);
 let cone=cones13[0];q.x=cone.x;q.z=cone.z;indexBody(q);p.x=q.x;p.z=q.z;props13(dt);assert.ok(cone.hit&&cone.y>0);
 mark13(q,modelFor(q));q.z+=.5;mark13(q,modelFor(q));assert.ok(rubber13.length>=2);
 vertices=[];drawProps13();assert.ok(vertices.every(Number.isFinite));endBodies();
 p.car=null;for(let k=0;k<12;k++){p.step=k*.55;p.gait=1;p.run13=k/12;cover9=k===0;vertices=[];human(p,true);assert.ok(vertices.length>250&&vertices.every(Number.isFinite))}
 console.log('PASS steering, all vehicle parameters, pedestrian avoidance, yielding, cone impact, skids and pose cycle. Stopping from 20 m/s in meters',dry,rain,dirt)
}`);
test(`{
 let calls=0,params=()=>({value:0,setValueAtTime(v){assert.ok(Number.isFinite(v));this.value=v},setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v},exponentialRampToValueAtTime(v){assert.ok(v>0)}});
 function unit(){return {connect(){},disconnect(){},start(){calls++},stop(){},gain:params(),delayTime:params(),frequency:params(),playbackRate:params(),positionX:params(),positionY:params(),positionZ:params()}}
 window.AudioContext=class{
  constructor(){this.sampleRate=8000;this.currentTime=0;this.state='running'}
  createGain=unit;createBiquadFilter=unit;createDelay=unit;createDynamicsCompressor=unit;createOscillator=unit;createPanner=unit;createBufferSource=unit;
  createBuffer(a,b){return {getChannelData(){return new Float32Array(b)}}}
 };
 camPos=[0,2,0];camYaw=0;
 assert.ok(soundPosition14({x:2,z:2})[0]<0);camYaw=PI;assert.ok(soundPosition14({x:2,z:2})[0]>0);
 playing=true;ambienceOn=true;paused=false;interior=null;scene=null;weather='RAIN';
 initMix14();mix14.motor={};p.car=cars[0];p.x=p.car.x;p.z=p.car.z;
 mixStep14();assert.ok(mix14.loops.has('rain')&&mix14.loops.has(p.car));
 let count=calls;horn14();assert.ok(calls>count);
 for(let k of ['cone','latch','step','click','crash','shot','gravel','splash','thunder'])oneShot14(p,k);
 mix14.ctx.currentTime=1;weather='CLEAR';p.car=null;mixStep14();assert.ok(!mix14.loops.has('rain'));
 paused=true;mixStep14();assert.equal(mix14.loops.size,0);assert.equal(mix14.master.gain.value,0);
 console.log('PASS spatial coordinates, engine and weather channels, one-shot graph, mute and channel cleanup.');
}`);
test(`{
 const inside=frustum15(new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]));
 let box15={l:-2,r:2,b:-1,t:1,f:-1,k:1};assert.ok(inside(box15));assert.ok(!inside({...box15,l:3,r:4}));
 assert.ok(tiles.size>200);for(let cell of tiles.values())assert.ok(cell.count%3===0&&Number.isFinite(cell.radius));
 let c=cars.find(c=>!c.ai&&!c.owner&&c.kind==='sedan');p.x=c.x;p.z=c.z-5;vertices=[];
 queueCar15(c);let v1=packFrame15().slice();assert.ok(v1.length>1000&&v1.every(Number.isFinite));
 queueCar15(c);let v2=packFrame15();assert.deepEqual(v1,v2);let prev=c.col;c.col='#209912';queueCar15(c);assert.notDeepEqual(v1,packFrame15());c.col=prev;
 vertices=[];for(let c of cars)lowDetailCar(c,false);for(let q of people)lowDetailHuman(q);
 palm(5,10,7);assert.ok(vertices.length>10000&&vertices.every(Number.isFinite));
 console.log('PASS frustum rejection, tile bounds, car reuse and repaint invalidation, distant meshes and palm geometry.');
}`);
test(`{
 const bytes=new Uint8Array(32*32*4);
 const walls=[{x:0,z:0,w:4,d:4,h:6}];
 const get=(x,z)=>bytes[((z+16)*32+x+16)*4];
 sunMask16(bytes,32,0,0,[1,1,0],walls);
 assert(get(-5,0)>0 && !get(5,0) && !get(-12,0) && !get(0,7));
 sunMask16(bytes,32,0,0,[0,1,-1],walls);
 assert(get(0,5)>0 && !get(0,-5));
 sunMask16(bytes,32,0,0,[0,-1,0],walls);
 assert(!bytes.some(Boolean));
 let full=0,coarse=0;
 for(const tile of tiles.values()){
  assert(tile.coarse16%3===0&&tile.coarse16<=tile.count);
  full+=tile.count;coarse+=tile.coarse16
 }
 assert(coarse<full);
 console.log('PASS sun ray direction, cutoff, night and LOD. Static triangles, full and coarse:',full/3,coarse/3);
 const before=localStorage.getItem('harbor-city-save');
 slot16='harbor-drive-16';wallet=1789;save(true);
 assert.equal(JSON.parse(localStorage.getItem(slot16)).wallet,1789);
 assert.equal(localStorage.getItem('harbor-city-save'),before);
 console.log('PASS quick drive separate from story save');
}`);
test(`{
 clearPolice();interior=null;scene=null;paused=false;playing=true;dead=false;p.car=null;day=12;weather='CLEAR';
 assert(COAST.area>20*2589988.11);
 assert(tide17.shops.every(q=>!blocked(q.x,q.z,.5)));
 assert(tide17.streets.length>1000);
 assert(cars.filter(c=>c.district17!=null).every(c=>Number.isFinite(c.cruise)&&c.col));
 for(const b of COAST.boroughs){
  p.x=b.x;p.z=b.z;populate17(true);
  assert(tide17.residents.size<=94&&tide17.residents.size>0,b.name);
  assert(tide17.shops.some(q=>q.name.endsWith(b.name)));
  assert(cars.some(c=>c.district17===b.id),b.name+" traffic");
 }
 p.x=3;p.z=24;populate17(true);
 const activeNow=[...tide17.residents.values()],start=activeNow.map(q=>({x:q.x,z:q.z}));
 for(let i=0;i<120;i++){elapsed+=1/30;beginBodies();for(const q of activeNow)npcStep(q,1/30);endBodies()}
 const moving=activeNow.filter((q,i)=>dist(q,start[i])>1).length;
 assert(moving>activeNow.length*.55);
 assert(activeNow.some(q=>q.house)&&activeNow.some(q=>q.venue));
 weather='RAIN';for(const q of activeNow)npcStep(q,.03);
 assert(activeNow.some(q=>q.umbrella));weather='CLEAR';
 console.log('PASS',COAST.boroughs.length,'districts, routes',tide17.streets.length,'moving residents',moving,'of',activeNow.length,'rain and spawn limits',tide17.counts);
 const q=tide17.shops.find(q=>q.kind==='market');
 p.x=q.x;p.z=q.z;assert.equal(nearestPlace(),q);selectedService=q;
 interact();const market=tide17.parcels[q.lot];assert(market.open18);stepDoors18(.5);
 Object.assign(p,coords18(market,0,market.depth18*.63-1.4));wallet=225;interact();$('indoorSnack').onclick();assert.equal(wallet,213);
 closePanel();assert(!interior);
 const bakery=tide17.shops.find(s=>s.opens===5);day=1;enterInterior(bakery);assert(!interior);
 const deli=tide17.shops.find(s=>s.opens===16);
 assert(open17(deli,2)&&open17(deli,19)&&!open17(deli,3));
 const lot=tide17.parcels.find(q=>q.style==='villa');Object.assign(p,coords18(lot,0,0));assert(worldSolid(p,p.x,p.z));
 separateOnLoad11();assert(!worldSolid(p,p.x,p.z));
 console.log('PASS storefront clearance, entry, purchase, exit, midnight hours and relocated save');
}`);
test(`{
 for(const town of COAST.boroughs){
  let {x,z}=town;const group=radarTiles17(x,z);
  for(const wall of obstacles)if(Math.abs(wall.x-x)<136&&Math.abs(wall.z-z)<136)assert(group.walls.has(wall));
  assert([...group.land].length)
 }
 const venue=tide17.shops.find(q=>q.kind==='food'&&q.opens===5);
 day=10;p.x=venue.x;p.z=venue.z;wallet=100;interact();stepDoors18(.5);
 const restaurant=tide17.parcels[venue.lot];Object.assign(p,coords18(restaurant,0,restaurant.depth18*.63-1.45));interact();$('indoorMeal').onclick();
 assert.equal(wallet,100-venue.cost17);closePanel();
 console.log('PASS local radar coverage and menu prices',new Set(tide17.shops.map(q=>q.brand)).size,'trading names');
}`);
