'use strict';
// Local road lookup for surface resistance and tire sounds. Only index the
// segments, not individual painted lines.
const roadBins13=new Map();
function indexRoads13(){
 for(let path of roadPaths)for(let j=1;j<path.points.length;j++){
  let [x,z]=path.points[j-1],[x1,z1]=path.points[j],a=x1-x,b=z1-z,l2=a*a+b*b;
  if(!l2)continue;
  let r=path.width*.5+.65,segment={x,z,a,b,l2,r2:r*r};
  for(let i=Math.floor((Math.min(x,x1)-r)/40);i<=Math.floor((Math.max(x,x1)+r)/40);i++)
   for(let k=Math.floor((Math.min(z,z1)-r)/40);k<=Math.floor((Math.max(z,z1)+r)/40);k++){
    let id=i*4096+k;if(!roadBins13.has(id))roadBins13.set(id,[]);roadBins13.get(id).push(segment)
   }
 }
}
function paved13(x,z){
 let list=roadBins13.get(Math.floor(x/40)*4096+Math.floor(z/40));
 if(list)for(let q of list){
  let dx=x-q.x,dz=z-q.z,t=clamp((dx*q.a+dz*q.b)/q.l2,0,1);
  if((dx-q.a*t)**2+(dz-q.b*t)**2<=q.r2)return true
 }
 return gasStations.some(q=>Math.abs(x-q.x)<15&&Math.abs(z-q.z)<10)
}
// Single-track handling. Longitudinal and lateral forces share tire grip.
// Integrate a yaw response and sprung body separately from wheel movement.
function forces13(q,m,up,steer,brake,dt,wet,hard,level){
 const old=q.speed,v=Math.abs(old),bike=m.k==='bike',water=m.k==='boat';
 const wheelbase=m.ax?m.ax*2:bike?1.44:3.45;
 const d=zones22(q),tireWear=water?0:Math.max(d[2],d[3])*.004;
 const mu=m.grip*(1-tireWear)*(water?1:hard?(wet?.73:1):wet?.46:.64);
 const traction=9.81*mu,reverse=old*up<-.03;
 const top=Math.max(5,(m.max+level*2)*(1-q.damage*.0048));
 const power=m.hp*746*.85*(1+level*.055),area=m.w*m.h*.86;
 const gears=[0,.18,.315,.47,.65,.82,1.08];
 let gear=1;while(gear<6&&v>top*gears[gear])gear++;
 q.gear13=old<-.1?-1:gear;
 q.rpm13=clamp(850+5700*v/(gears[gear]*top)+Math.abs(up)*480,850,7350);
 const driven=m.drive==='FWD'?.71:m.drive==='RWD'?.80:1;
 let force=(1-q.damage*.007)*Math.min(m.accel+level*.6,power/(m.mass*Math.max(v,3)),traction*driven);
 if(water)force=(1-q.damage*.007)*m.accel*(1-.7*(v/top)**2);
 const resistance=water?v*.19:(.5*1.225*.32*area*v*v/m.mass+(hard?.16:1.27)+(up?0:.36)+(!hard?v*.035:0));
 let accel=brake||reverse?-Math.sign(old)*traction*(brake?.97:.91):up*force;
 const latCap=Math.sqrt(Math.max(.01,traction*traction-accel*accel));
 let next=old+dt*accel;
 if((brake||reverse)&&next*old<=0)next=0;
 q.speed=clamp(Math.sign(next)*Math.max(0,Math.abs(next)-dt*resistance),-9,top);
 q.steer=lerp(q.steer||0,steer,1-Math.exp(-dt*(bike?11:7)));
 const steering=(q.steer+(water?0:(d[2]-d[3])*.0017)*Math.min(1,v/6))*(bike?.49:.585)/(1+.0036*v*v);
 const ideal=q.speed*Math.tan(steering)/wheelbase;
 const limit=water?.74:latCap/Math.max(v,2);
 const desired=clamp(ideal,-limit,limit);
 q.yaw13=lerp(q.yaw13||0,desired,1-Math.exp(-dt*(water?2.1:bike?10:6)));
 let lateral=q.speed*q.yaw13;
 const excess=clamp((Math.abs(ideal)*v-latCap)/Math.max(traction,1),0,1);
 const tail=(brake?.29:0)+excess*(m.drive==='FWD'?.044:.095)+(wet?.032:.013);
 q.slip=lerp(q.slip||0,Math.sign(ideal)*tail*clamp(v/9,0,1)*Math.abs(q.steer),1-Math.exp(-dt*5*mu));
 q.braking13=brake||reverse;
 q.skidding13=!water&&v>5&&(Math.abs(q.slip)>.134||brake&&Math.abs(steer)>.55);
 q.offroad13=!hard&&!water;
 q.roll=lerp(q.roll||0,clamp(lateral*(bike?-.056:.0075),-.52,.52),1-Math.exp(-dt*6));
 q.pitch=lerp(q.pitch||0,clamp((q.speed-old)/dt,-12,12)*.003,1-Math.exp(-dt*6));
 q.rot9=((q.rot9||0)-q.speed*dt/(bike?.285:.338))%TAU;
 const bump=(Math.sin(q.z*2.6+q.x*1.8)+.32*Math.sin(q.x*4.7-q.z*5.2))*(hard?.51:2.5);
 q.spring=(q.spring||0)+dt*(bump*Math.min(1,v*.17)-(q.suspension||0)*126-(q.spring||0)*12);
 q.suspension=clamp((q.suspension||0)+dt*q.spring,-.069,.069);
 return dt*(q.yaw13+q.slip*.35)
}
function drivePhysics(q,up,left,brake,dt){
 const m=modelFor(q)||fleet[1],wet=weather==='RAIN'||weather==='STORM',boat=m.kind==='boat',hard=boat||paved13(q.x,q.z);
 let steps=Math.ceil(dt*60),t=dt/steps;
 for(let i=0;i<steps;i++){
  const throttle=q.fuel<=0||q.damage>=96?(q.speed*up<0?up:0):up;
  let turn=forces13(q,m,throttle,left,!!brake,t,wet,hard,q===personalRide?vehicleLevel:0);
  if(Math.abs(q.speed)<.015)continue;
  if(Math.abs(turn)>.00001&&!bodyBlock(q,q.x,q.z,q.a+turn))q.a+=turn;
  let travel=q.speed*t,ox=q.x,oz=q.z;
  moveEntity(q,Math.sin(q.a-q.slip)*travel,Math.cos(q.a-q.slip)*travel);
  q.fuel=clamp(q.fuel-Math.hypot(q.x-ox,q.z-oz)*(.010+.003*Math.abs(throttle)),0,100)
 }
 if(q.damage>65&&dist(q,p)<40&&Math.random()<dt*8)emit9(q,'smoke',2);
 if(Math.abs(q.speed)>4&&(boat||wet||q.skidding13||!hard))emit9(q,boat||wet?'spray':hard?'smoke':'dust',2);
 if(q.skidding13&&hard&&!wet)mark13(q,m);
 else q.lastRubber=null
}
const rubber13=[],cones13=[];
function mark13(q,m){
 if(q.lastRubber&&dist(q,q.lastRubber)<.19)return;
 let pts=[-1,1].map(k=>({x:q.x+Math.cos(q.a)*k*m.w*.39-Math.sin(q.a)*m.l*.29,z:q.z-Math.sin(q.a)*k*m.w*.39-Math.cos(q.a)*m.l*.29}));
 if(q.lastRubber&&dist(q,q.lastRubber)<4)for(let i=0;i<2;i++)rubber13.push({a:q.lastRubber.pts[i],b:pts[i],end:elapsed+18});
 q.lastRubber={x:q.x,z:q.z,pts};if(rubber13.length>120)rubber13.splice(0,2)
}
function initStreet13(){
 indexRoads13();
 for(let z of [-184,-99,52,146])for(let offset of [-160,0,160])for(let i=0;i<3;i++){
  let x=offset+7-i*.37,t=z+i*2.2;
  if(!blocked(x,t,.32))cones13.push({x,z:t,y:0,vx:0,vz:0,vy:0,fall:0})
 }
}
function props13(dt){
 while(rubber13.length&&rubber13[0].end<elapsed)rubber13.shift();
 for(let q of cones13){
  if(dist(q,p)>74)continue;
  if(q.y<.65&&!(elapsed<q.until)){
   for(let c of nearbyBodies(q,q.x,q.z,4)){
    if(!c.kind||Math.abs(c.speed)<1||circleBox(q.x,q.z,c,c.x,c.z,c.a)<=0)continue;
    let force=clamp(c.speed*.44,-5,11);q.vx=force*Math.sin(c.a)+Math.cos(c.a)*1.4;q.vz=force*Math.cos(c.a)-Math.sin(c.a)*1.4;
    q.vy=clamp(Math.abs(force)*.55,1,4);q.until=elapsed+.45;q.hit=true;oneShot14(q,'cone');break
   }
  }
  if(!q.hit)continue;
  q.vy-=dt*9.81;q.y+=q.vy*dt;
  if(q.y<=0){q.y=0;q.vy=Math.abs(q.vy)*.31;q.vx*=.73;q.vz*=.73}
  if(blocked(q.x+q.vx*dt,q.z+q.vz*dt,.25)){q.vx*=-.35;q.vz*=-.35}
  q.x+=q.vx*dt;q.z+=q.vz*dt;q.fall=Math.min(PI/2,q.fall+dt*5.8);
  if(!q.y&&Math.hypot(q.vx,q.vz,q.vy)<.27)q.hit=false
 }
}
function drawProps13(){
 for(let m of rubber13)if(dist(m.a,p)<49)line(m.a.x,m.a.z,m.b.x,m.b.z,.13,.155,'#202330');
 for(let q of cones13)if(dist(q,p)<66){
  let y=q.y+.14,at=t=>[q.x+t*Math.sin(q.fall),y+.043+.17*Math.sin(q.fall)+t*Math.cos(q.fall),q.z];
  if(!q.fall)box(q.x,y,q.z,.42,.048,.42,'#22252b');else tube(at(-.025),at(.023),.22,.22,'#22252b');
  tube(at(0),at(.26),.17,.101,'#fa5926');tube(at(.26),at(.39),.101,.067,'#f7f0d5');tube(at(.39),at(.55),.067,.023,'#f25d26')
 }
}
// Project nearby traffic onto each driver's path and brake using available stopping distance.
function traffic13(q,cruise,dt){
 let speed=trafficRed(q)||q.damage>=96?0:cruise*(1-q.damage*.006);
 let s=Math.sin(q.a),c=Math.cos(q.a),wet=weather==='RAIN'||weather==='STORM';
 if(wet)speed*=.82;
 for(let o of nearbyBodies(q,q.x,q.z,Math.min(34,9+q.speed*1.66))){
  let x=o.x-q.x,z=o.z-q.z,along=x*s+z*c,lateral=x*c-z*s;
  if(along<=0)continue;
  let speedO=o.kind?o.speed||0:(o.gait||0)*(o.speed||1.4);
  let ahead=speedO*Math.cos(o.a-q.a),across=speedO*Math.sin(o.a-q.a);
  let eta=clamp(along/Math.max(3,q.speed-ahead),0,1.25);
  if(Math.abs(lateral)>1.82&&Math.abs(lateral+across*eta)>1.82)continue;
  let gap=along-(o.kind?5.7:3.55);
  speed=Math.min(speed,Math.max(0,ahead*.68+gap*.79));
  if(gap<.15)speed=0
 }
 q.braking13=speed<q.speed-1;
 q.speed=clamp(q.speed+clamp(speed-q.speed,-dt*8.7,dt*3.1),0,cruise);
 q.rot9=((q.rot9||0)-q.speed*dt/.34)%TAU
}
function avoid13(q,dt){
 let nearest=1.66,threat=null;
 for(let c of nearbyBodies(q,q.x,q.z,18)){
  if(!c.kind||Math.abs(c.speed)<2)continue;
  let u=(q.x-c.x),v=(q.z-c.z),s=Math.sin(c.a),f=Math.cos(c.a),side=u*f-v*s,t=(u*s+v*f)/c.speed;
  if(t<0||t>=nearest||Math.abs(side)>2.22)continue;
  nearest=t;threat=c.a+(side>0?1:-1)*PI/2
 }
 if(threat===null)return false;
 q.mood='DODGING';q.a+=wrap(threat-q.a)*Math.min(1,dt*15);
 let travel=dt*3.24;moveEntity(q,Math.sin(threat)*travel,Math.cos(threat)*travel);
 q.step+=travel*4;q.waitUntil=elapsed+.45;return true
}
function walk13(q,goal,sp,dt){
 let wanted=angle(q,goal),best=-Infinity,turn=wanted;
 const near=nearbyBodies(q,q.x,q.z,2.8);
 for(let off of [0,.58,-.58,1.19,-1.19,1.72,-1.72,PI]){
  let a=wanted+off,s=Math.sin(a),c=Math.cos(a);
  if(blocked(q.x+s*.62,q.z+c*.62,.425))continue;
  let score=2*Math.cos(off)+.42*Math.cos(q.a-a);
  if(blocked(q.x+s*1.48,q.z+c*1.48,.44))score-=2.8;
  for(let o of near){
   let d=Math.hypot(o.x-q.x-s*.85,o.z-q.z-c*.85);
   score-=Math.max(0,(o.kind?2.1:1.08)-d)*3
  }
  if(score>best){best=score;turn=a}
  if(score>2.25)break
 }
 q.a+=wrap(turn-q.a)*Math.min(1,dt*7);
 return sp*Math.max(.22,Math.cos(turn-q.a))
}
