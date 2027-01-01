'use strict';
// A single visitor owns the threshold until their return to the footpath.
// Use local coordinates so the same controller can navigate any frontage.
let town19={homes:{},shops:{},orders:0,contacts:{},task:null};
function visit19(q,entry,action,wait){
 const lot=entry.lot;
 if(!lot||lot.visitor||!entry.clear||lot.shop&&!open17(lot.shop))return false;
 const inside=lot.shop?lot.depth18*.63-1.58:3.15;
 const stop=lot.shop?1.2*(q.id%2?1:-1):0;
 const path=[[0,-1.55],[0,1.35],[0,inside],[stop,inside],[0,inside],[0,1.35],[0,-1.55]];
 lot.visitor=q;
 q.trip={lot,entry,action,wait,path:path.map(([u,v])=>coords18(lot,u,v)),index:0,stall:0};
 q.approach=null;return true
}
function release19(q){
 if(!q.trip)return;
 const {lot,entry}=q.trip;
 lot.visitor=null;q.trip=null;q.returning=entry.gate;q.visits++;
 q.errand=(entry.index+(q.id%2?1:7)*(1+q.visits%3)+8)%8
}
function enter19(q,dt){
 const t=q.trip,lot=t.lot,v=v18(lot,q.x,q.z);
 q.umbrella=false;
 if(q.panic>0&&t.index<4){t.index=v>1?4:6;q.waitUntil=0}
 if(elapsed<q.waitUntil)return;
 if(t.index===1&&lot.shop&&!open17(lot.shop)&&v<-.5){release19(q);return}
 if((t.index===1||t.index===6)&&lot.slide<.97){
  q.mood='OPENING DOOR';q.a=angle(q,t.path[t.index]);
  if(!lot.open18){lot.open18=true;lot.until=elapsed+5;moving18.add(lot);if(dist(p,q)<18)oneShot14(q,'latch',.35)}
  return
 }
 let dest=t.path[t.index],gap=dist(q,dest);
 if(gap<.15){
  if(t.index===3){
   q.mood=t.action;q.waitUntil=elapsed+t.wait+(q.id%5);
   q.a=angle(q,coords18(lot,0,lot.depth18*.64));
   if(t.action==='SHOPPING'){
    q.shopping=true;let store=town19.shops[lot.id];
    if(store&&store.stock>0&&open17(lot.shop)){
     trade19(lot,store,1);
     if(dist(q,p)<16)notify(lot.shop.brand+' · '+q.name.split(' ')[0]+' paid $'+store.price)
    }
   }else q.shopping=false
  }
  if(++t.index>=t.path.length)release19(q);
  return
 }
 const a=angle(q,dest),step=Math.min(gap,q.speed*dt);
 q.a+=wrap(a-q.a)*Math.min(1,dt*9);q.mood='WALKING';
 let x=q.x,z=q.z;
 moveEntity(q,Math.sin(a)*step,Math.cos(a)*step);
 const d=Math.hypot(q.x-x,q.z-z);
 q.step+=d*4.35;t.stall=d<step*.25?t.stall+dt:0;
 if(t.stall>1.8){
  if(v<-.65)release19(q);
  else if(t.index<4)t.index=v>1?4:6;
  t.stall=0
 }
}
function remember19(q){
 const count=town19.contacts[q.id]||0;
 town19.contacts[q.id]=Math.min(99,count+1);
 return count?'Good to see you again. ':''
}
// Three physical pickup spots along each shop counter, with a rotating ticket.
const goods19=['Amber','Mint','Plum'],tones19=['#f6aa4b','#55dbc1','#c48ae9'];
function station19(lot,k){return coords18(lot,(k-1)*1.85,lot.depth18*.63-1.52)}
function shiftGoal19(){
 const t=town19.task;if(!t)return null;
 const lot=tide17.parcels[t.id];
 return indoor18()===lot?station19(lot,t.list[t.step]):lot.shop
}
function scan19(lot){
 const t=town19.task;
 if(!t||t.id!==lot.id)return false;
 if(!open17(lot.shop)){notify('Closed · Return during business hours');return true}
 const goal=station19(lot,t.list[t.step]);
 if(dist(p,goal)>1.08)return false;
 t.step++;oneShot14(p,'latch',.65);
 if(t.step===t.list.length){
  const bonus=elapsed<t.until?35:0,pay=105+Math.min(60,town19.orders*5)+bonus;
  town19.orders++;town19.task=null;wallet+=pay;reputation+=5;
  notify('Order packed · +$'+pay+(bonus?' · Speed bonus':''))
 }else notify('Packed · Next up '+goods19[t.list[t.step]]);
 save(true);return true
}
function shiftHud19(){
 const t=town19.task;if(!t)return;
 const lot=tide17.parcels[t.id];
 $('missionCounter').textContent='COUNTER SHIFT  /  '+(t.step+1)+' OF '+t.list.length;
 $('jobTitle').textContent=lot.shop.brand;
 $('jobText').textContent=indoor18()===lot?'Walk to '+goods19[t.list[t.step]]+' and tap PACK.':'Return to the counter.';
 $('distance').textContent=Math.round(dist(p,shiftGoal19()))+' m · '+(elapsed<t.until?'Bonus '+Math.ceil(t.until-elapsed)+'s':'Base pay secured on completion')
}
function store19(q,out){
 const lot=tide17.parcels[q.lot],store=town19.shops[q.lot];
 out.insertAdjacentHTML('beforeend',panelButton('work19',town19.task?'Cancel current shift':'Pack a three-item order','Earn $'+(105+Math.min(60,town19.orders*5))+' plus a $35 bonus within 18 seconds')+
 (store?panelButton('manage19','Manage shop',store.stock+' units left · $'+store.cash+' in register'):lot.footTraffic?panelButton('invest19','Buy storefront · $720','12 units included. Customers pay during nearby visits.'):''));
 $('work19').onclick=()=>{
  if(!town19.task){
   const first=(q.lot+town19.orders)%3,d=town19.orders%2?1:2;
   town19.task={id:q.lot,list:[first,(first+d)%3,(first+2*d)%3],step:0,until:elapsed+18};
   gpsWaypoint=null;notify('Pack '+goods19[first]+' first · Follow the gold marker')
  }else town19.task=null;
  save(true);closePanel()
 };
 if(!store&&!lot.footTraffic)return;
 if(!store)$('invest19').onclick=()=>spend(720,()=>{
  town19.shops[lot.id]={stock:12,cash:0,sales:0,price:18,revenue:0,wages:0,clock:0,expenses:0};rooms18.delete(lot);reputation+=8;openPanel('interiorService')
 });
 else $('manage19').onclick=()=>manage19(out,q,lot,store)
}
function home19(q){return q&&!q.shop&&q.style!=='office'}
function housing19(q){
 openPanel('housing19');
 const out=$('panelContent'),own=town19.homes[q.id],price=q.style==='flats'?520:q.style==='villa'?950:690;
 out.innerHTML='<h2>'+title18(q)+'</h2><p>'+(own?'Your residence · '+goods19[own.color]+' accents':'Available · $'+price)+'</p>'+
 (own?panelButton('sleep19','Rest six hours and save')+panelButton('paint19','Change interior palette · $25'):panelButton('own19','Purchase for $'+price))+
 panelButton('back19','Return to room');
 $('back19').onclick=closePanel;
 if(!own)$('own19').onclick=()=>spend(price,()=>{town19.homes[q.id]={color:q.seed%3};rooms18.delete(q);housing19(q)});
 else{
  $('sleep19').onclick=()=>{day=(day+6)%24;p.health=stamina=100;closePanel();save()};
  $('paint19').onclick=()=>spend(25,()=>{own.color=(own.color+1)%3;rooms18.delete(q);housing19(q)})
 }
}
function properties19(out){
 const houses=Object.keys(town19.homes),shops=Object.keys(town19.shops);
 out.innerHTML='<h2>Neighborhood</h2><p>'+town19.orders+' orders packed · '+Object.keys(town19.contacts).length+' locals met</p><p>Work a shift or buy a shop at its counter. Walk into a home to see the asking price. Select your address below for GPS.</p>';
 for(const id of [...houses,...shops]){
  const q=tide17.parcels[id],s=town19.shops[id];
  out.insertAdjacentHTML('beforeend',panelButton('nav19'+id,title18(q),Math.round(dist(p,q))+' m'+(s?' · $'+s.cash+' in register':' · Residence')));
  $('nav19'+id).onclick=()=>navigatePlace({...coords18(q,0,-2),name:title18(q)})
 }
 if(town19.task){out.insertAdjacentHTML('beforeend',panelButton('end19','End counter shift'));$('end19').onclick=()=>{town19.task=null;save(true);closePanel()}}
}
// localStorage replaces one key atomically. Keep the last good revision
// while rejecting malformed records before touching either protagonist.
function decode19(raw){
 let s;try{s=JSON.parse(raw)}catch{return null}
 if(!s||![0,1].includes(s.active)||!Number.isFinite(s.wallet)||s.wallet<0||!Number.isFinite(s.day)||s.day<0||s.day>=24||
 !Array.isArray(s.chars)||s.chars.length!==2||s.chars.some(q=>!q||![q.x,q.z,q.a,q.health].every(Number.isFinite))||
 !['CLEAR','RAIN','STORM','OVERCAST'].includes(s.weather)||s.living?.collection&&!Array.isArray(s.living.collection))return null;
 if(s.generation?.outfits&&!Array.isArray(s.generation.outfits)||s.living?.visual?.loadout&&!Array.isArray(s.living.visual.loadout))return null;
 if(s.town19){
  const v=s.town19,t=v.task;
  if(v.tour!=null&&(!Number.isInteger(v.tour)||v.tour<0||v.tour>4)||!v.homes||!v.shops||!v.contacts||!Number.isInteger(v.orders)||
    Object.keys(v.homes).some(k=>!home19(tide17.parcels[k])||![0,1,2].includes(v.homes[k]?.color))||Object.keys(v.shops).some(k=>!tide17.parcels[k]?.shop||!['stock','cash','sales','price','revenue','wages','clock','expenses'].every(f=>Number.isFinite(v.shops[k]?.[f])&&v.shops[k][f]>=0))||
    t&&(!tide17.parcels[t.id]?.shop||![0,1,2].includes(t.step)||!Array.isArray(t.list)||t.list.length!==3||t.list.some(k=>![0,1,2].includes(k))))return null
 }
 return s
}
function write19(key,raw){
 if(!decode19(raw))throw Error('Invalid save');
 const old=localStorage.getItem(key);
 if(old&&old!==raw&&decode19(old))localStorage.setItem(key+'.backup',old);
 localStorage.setItem(key,raw)
}
function read19(){
 const primary=decode19(localStorage.getItem(slot16)),s=primary||decode19(localStorage.getItem(slot16+'.backup'));
 if(!s)return null;
 town19=s.town19||{homes:{},shops:{},orders:0,contacts:{},task:null};
 if(town19.task)town19.task.until=elapsed+Math.min(18,town19.task.remaining||0);
 payroll19=0;rooms18.clear();s.recovered=!primary;return s
}

// Each borough gets a stamped travel stop at an existing accessible store.
// The same record drives the skyline feature, sign, map and saved stamp.
const trail19=[];
function guide19(){
 const titles=['Westbridge','Harbor Heights','Crescent Landing','Westhaven Station','Silverpine Mountains','Ashton Valley','Ironwood','Port Meridian','Redwood Hills','Lark Inlet','Northpoint','Old Harbor','East Harbor','Sunset Coast','Crescent Island','Pine Lookout','Blackwater County','Mill Exchange'];
 const icons=[1,0,2,3,1,3,0,2,1,2,3,0,0,2,2,1,3,0];
 for(const r of tide17.streets)for(const a of r.venues)if(a.clear)a.lot.footTraffic=true;
 for(const b of COAST.boroughs){
  const shops=tide17.shops.filter(s=>s.lot<6152&&s.name.endsWith(' · '+b.name)&&tide17.parcels[s.lot].footTraffic);
  const rank=s=>dist(s,b)+(s.closes===24?0:600);
  const q=tide17.parcels[shops.sort((a,c)=>rank(a)-rank(c))[0]?.lot];
  if(!q)continue;
  q.stop19={x:q.shop.x,z:q.shop.z,icon:icons[b.id],index:b.id,lot:q.id,category:'collect',symbol:'◇',name:titles[b.id]+' · '+b.name};
  trail19.push(q.stop19)
 }
}
function stamp19(q){
 if(!q?.stop19)return;
 const stamps=town19.stamps??={};
 if(stamps[q.id])return;
 stamps[q.id]=true;const count=Object.keys(stamps).length;
 const bonus=count===trail19.length?1250:count%3===0?250:75;
 wallet+=bonus;reputation+=8;
 if(gpsWaypoint&&dist(gpsWaypoint,q.shop)<1)gpsWaypoint=null;
 save(true);notify(q.stop19.name+' · '+count+'/'+trail19.length+' · +$'+bonus)
}
function trailPanel19(out){
 const stamps=town19.stamps||{},list=trail19.slice().sort((a,b)=>Number(!!stamps[a.lot])-Number(!!stamps[b.lot])||dist(p,a)-dist(p,b));
 out.innerHTML='<h2>Coastal passport</h2><p>'+Object.keys(stamps).length+' of '+list.length+' stamps. Visit each marked shop counter during opening hours. Every third stamp pays extra.</p>';
 tour20(out);for(const t of list){
  const q=tide17.parcels[t.lot];
  out.insertAdjacentHTML('beforeend',panelButton('trip'+t.lot,(stamps[t.lot]?'✓ ':'')+t.name,q.shop.brand+' · '+q.shop.times+' · '+routeLength(dist(p,t))));
  $('trip'+t.lot).onclick=()=>navigatePlace(t)
 }
}
function tower19(q){
 const x=q.x,z=q.z,h=q.h+.31,a=q.stop19.index%3;
 const paint=['#b05436','#3c7076','#375078'][a],metal='#375061',ivory='#f4e0bc',lit=lampColor10(q.shop.tint);
 const post=(u,v,r,height)=>box(x+u,h,z+v,r,height,r,metal);
 const ring=(y,r,d,c)=>cone(x,h+y,z,r,r,d,c,12);
 const b=(y,w,d,l,c,angle=0)=>box(x,h+y,z,w,d,l,c,angle);
 switch(q.stop19.icon){
  case 0:
   for(let i=0;i<3;i++){b(i*2.6,6-i,2.6,5-i,paint);b(i*2.6+2.3,6.2-i,.17,5.2-i,lit)}
   post(0,0,.17,11);b(10.87,.3,.36,.3,lit);break;
  case 1:
   for(const i of [-1,1])for(const j of [-1,1])post(1.6*i,1.6*j,.19,5.2);
   ring(5,2.63,.18,metal);ring(5.18,2.46,3.45,paint);ring(6.6,2.48,.65,ivory);ring(8.48,2.53,.25,lit);
   cone(x,h+8.73,z,2.7,.1,1.52,metal,12);break;
  case 2:
   for(let i=0;i<5;i++)ring(i*1.7,2.32-i*.16,1.7,i%2?paint:ivory);
   ring(8.5,2.12,.33,metal);ring(8.83,1.28,1.61,lit);
   cone(x,h+10.44,z,1.84,.12,1.35,paint,12);break;
  case 3:
   for(let i=0;i<3;i++){const m=2.3-i*.56;for(const s of [-1,1])for(const k of [-1,1])box(x+s*m,h+i*4,z+k*m,.18,4,.18,metal);
    b(i*4+3.8,m*2+.4,.25,m*2+.4,paint)}
   post(0,0,.22,15);b(14.8,.4,.48,.4,lit);break
 }
}
const sky19={cloud:0,due:160,turn:0};
function advanceSky19(dt){
 if(!online19&&!paused&&elapsed>sky19.due&&!scene&&!missionStage&&!sideJob){
  const forecast=['OVERCAST','RAIN','OVERCAST','CLEAR','OVERCAST','STORM','RAIN','CLEAR'];
  weather=forecast[sky19.turn++%forecast.length];sky19.due=elapsed+80+(sky19.turn*37)%97;
  if(!indoor18()&&!interior)notify('County forecast · '+weather.toLowerCase())
 }
 const level=weather==='STORM'?.36:weather==='RAIN'?.28:weather==='OVERCAST'?.14:0;
 sky19.cloud=lerp(sky19.cloud,level,Math.min(1,dt*.32));
 if(weather==='STORM'||weather==='RAIN')for(const a of rainDrops){
  a.y-=dt*(weather==='STORM'?14:10);if(a.y<.2)a.y+=17.8
 }
}
// The shop ledger advances during actual play. Remote shifts use demand
// estimates only after the local street simulation is out of range.
let payroll19=0;
function trade19(q,s,quantity){
 const units=Math.min(quantity,s.stock);
 if(units<=0)return;
 const band=Math.ceil(s.stock/6);
 s.sales+=units;s.stock-=units;s.cash+=units*s.price;s.revenue+=units*s.price;
 if(Math.ceil(s.stock/6)!==band)rooms18.delete(q)
}
function staff19(dt){
 payroll19+=dt;if(payroll19<1)return;
 const step=payroll19;payroll19=0;
 for(const id in town19.shops){
  const q=tide17.parcels[id],s=town19.shops[id];
  if(!s.working||!open17(q.shop))continue;
  s.clock+=step;if(s.clock<50)continue;
  s.clock-=50;
  if(s.cash<8){s.working=false;notify(q.shop.brand+' · Shift paused. Keep $8 in the till.');continue}
  s.cash-=8;s.wages+=8;
  if(dist(q,p)>250&&s.stock){
   const rush=day>11&&day<14||day>17&&day<20;
   let qty=(q.seed+s.wages/8)%3+(rush?2:1);
   if(weather==='STORM'||s.price>18)qty--;
   if(s.price<18)qty++;
   trade19(q,s,qty)
  }
 }
}
function manage19(out,q,lot,s){
 const income=s.revenue-s.wages-s.expenses;
 out.innerHTML='<h2>'+q.brand+'</h2><p>'+s.stock+' units · '+s.sales+' sold · $'+s.cash+' in till</p><p>Sales $'+s.revenue+' · Supply and hire costs $'+s.expenses+' · Wages $'+s.wages+' · Operating result $'+income+'</p>'+
 panelButton('stock19','Order 12 units · $72','Maximum 36 units')+
 panelButton('staff19',s.hired?(s.working?'Pause manager shift':'Start manager shift'):'Hire a manager · $120','Remote sales during open hours. $8 hourly from the till.')+
 panelButton('price19','Unit price · $'+s.price,'Cycle through $14, $18 and $24. Higher prices lower remote demand.')+
 panelButton('take19','Collect $'+Math.max(0,s.cash-(s.working?8:0)),s.working?'Leave $8 for payroll':'Withdraw available cash')+
 panelButton('back19','Back to counter');
 const refresh=()=>{save(true);manage19(out,q,lot,s)};
 $('stock19').onclick=()=>{
  if(s.stock>24)return notify('Storage full');
  spend(72,()=>{s.stock+=12;s.expenses+=72;rooms18.delete(lot);manage19(out,q,lot,s)})
 };
 $('staff19').onclick=()=>{
  if(!s.hired)spend(120,()=>{s.expenses+=120;s.hired=true;s.working=true;manage19(out,q,lot,s)});
  else{s.working=!s.working;refresh()}
 };
 $('price19').onclick=()=>{s.price=s.price===14?18:s.price===18?24:14;refresh()};
 $('take19').onclick=()=>{let pay=Math.max(0,s.cash-(s.working?8:0));wallet+=pay;s.cash-=pay;save(true);openPanel('interiorService')};
 $('back19').onclick=()=>openPanel('interiorService')
}

// Optional checkpoint tour. A stamp is permanent, a GPS pin can be cleared.
const circuit20=[
 {x:408,z:-1050,name:'Breakwater Beach',hint:'Reach the beach road on foot'},
 {x:-2730,z:-3890,name:'Meridian Port',hint:'Stop a vehicle between the cranes'},
 {x:-4760,z:-3760,name:'County Airfield',hint:'Park on the taxiway'},
 {x:-4200,z:3660,name:'Crown Range',hint:'Finish the lookout walk on foot'}
];
function tour20(out){
 const index=town19.tour||0,next=circuit20[index];
 out.insertAdjacentHTML('beforeend',panelButton('tour20',next?'Coast Run · '+next.name:'Coast Run · completed',next?index+'/4 · '+next.hint+' · $450 total':'Return to the lookout'));
 $('tour20').onclick=()=>{
  if(next)town19.tourActive=true;
  navigatePlace(next||circuit20[3]);save(true)
 }
}
function checkpoint20(){
 if(!town19.tourActive||online19||paused||scene||interior)return false;
 const i=town19.tour||0,t=circuit20[i];if(!t||dist(p,t)>12)return false;
 if((i===0||i===3)?!!p.car:!p.car||Math.abs(p.car.speed)>1){
  if(elapsed>=(checkpoint20.due||0)){notify(t.hint);checkpoint20.due=elapsed+3}
  return true
 }
 const bonus=i===3?225:75;wallet+=bonus;reputation+=5;
 const next=circuit20[town19.tour=i+1];town19.tourActive=!!next;
 if(!gpsWaypoint||dist(gpsWaypoint,t)<1){gpsWaypoint=next?{x:next.x,z:next.z}:null;routeCache=null}
 notify('+$'+bonus+' · '+(next?next.name+' · '+next.hint:'Coast Run complete'));
 oneShot14(p,'click',.55);save(true);return true
}
