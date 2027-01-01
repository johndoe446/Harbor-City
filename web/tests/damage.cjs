const {run}=require('../server/headless.cjs')();
run(`{
 cars=[];people=[];cops=[];escort=false;p.car=null;playing=true;paused=false;
 let a=spawnCar(27,8,PI/2,'#f5a545','sedan'),b=spawnCar(33,8,PI/2,'#555555','sedan');
 p.x=27;p.z=8;p.car=a;a.owner=p;chars[1-active].x=0;chars[1-active].z=0;
 beginBodies();a.speed=23;let old=a.x;
 assert.equal(moveEntity(a,5,0),false);assert.ok(a.x>=old&&a.x<b.x);
 assert.ok(a.damage>20);assert.ok(b.damage>0);assert.ok(zones22(a)[0]>20);assert.ok(zones22(b)[1]>0);
 endBodies();
 let v=a.damage;impact(a,b,1,0);assert.equal(a.damage,v);
 let model=modelFor(a),intact=mesh9(model,a.col,'silver',0,0,true),damaged=mesh9(model,a.col,'silver',a.damage,0,true,zones22(a));
 assert.ok(intact.length&&damaged.length);assert.notEqual(intact,damaged);
 assert.ok(Array.from(damaged).every(Number.isFinite));
 assert.ok(intact.some((value,i)=>Math.abs(value-damaged[i])>.03));
 // Hit the left door; mirror separation must remove actual triangles.
 let mild={...a,damage:0,crush22:[0,0,0,0]},severe={...mild};
 damage22(mild,2,4);damage22(severe,2,34);
 assert.ok(mild.damage<severe.damage);assert.ok(zones22(severe)[2]>=70);
 assert.ok(mesh9(model,a.col,'silver',severe.damage,0,true,zones22(severe)).length<intact.length);
 const stock={...mild,damage:0,crush22:[0,0,0,0],speed:0},wreck={...severe,speed:0};
 for(let i=0;i<60;i++){forces13(stock,model,1,0,false,1/60,false,true,0);forces13(wreck,model,1,0,false,1/60,false,true,0);}
 assert.ok(stock.speed>wreck.speed);
 personalRide=a;a.personal=true;save(true);let saved=read19();assert.equal(saved.living.personalRide.damage,a.damage);
 let before=zones22(a).slice();livingLoad(saved);assert.equal(JSON.stringify(zones22(personalRide)),JSON.stringify(before));
 healDamage22(personalRide,100);assert.equal(personalRide.damage,0);assert.ok(zones22(personalRide).every(v=>v===0));
 assert.equal(mesh9(model,a.col,'silver',0,0,true,zones22(personalRide)),intact);
 restoreDamage22(personalRide,{damage:30});assert.equal(personalRide.damage,30);assert.ok(zones22(personalRide).every(v=>v===0));
 // Disabled powertrains may brake but must never reverse under power.
 for(const [damage,fuel] of [[100,100],[0,0]]){
   const disabled={...a,damage,fuel,speed:.04,crush22:[0,0,0,0]};
   drivePhysics(disabled,-1,0,false,.1);
   assert.ok(disabled.speed>=0,'disabled drivetrain reversed: '+disabled.speed);
 }
 console.log('PASS swept car impact, two victims, collision cooldown, deformation, detached mirror, power loss, save, repair and legacy state');
}`)
