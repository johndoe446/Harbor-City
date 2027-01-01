'use strict';
/* Harbor City production milestone — original locations, map UI and activities. */
const gasStations=[
 {id:'gas-west',name:'Sunline Fuel · West End',x:-195,z:-120,storeX:-219,storeZ:-120,price:3.28},
 {id:'gas-north',name:'North Point Express',x:-133,z:350,storeX:-151,storeZ:350,price:3.19},
 {id:'gas-south',name:'Southbank Travel Stop',x:108,z:-286,storeX:108,storeZ:-305,price:3.39},
 {id:'gas-county',name:'Cypress Country Fuel',x:-436,z:-58,storeX:-452,storeZ:-76,price:3.09},
 {id:'gas-island',name:'Palm Coast Fuel',x:548,z:28,storeX:530,storeZ:28,price:3.79},
 {id:'gas-harbor',name:'Freight Harbor Service',x:188,z:396,storeX:188,storeZ:378,price:3.29}
].map(s=>({...s,kind:'gas',icon:'fuel',description:'Unleaded · $'+s.price.toFixed(2)+'/gal · Snacks and roadside supplies'}));
places.push(...gasStations);
const extraActivities=[
 {id:'roadside',name:'Roadside Rescue',icon:'W',price:260,description:'Help a stranded driver and deliver replacement supplies.',points:[{x:-420,z:30,text:'Collect repair supplies at Cypress Garage.',foot:true,interact:true},{x:-398,z:-100,text:'Help the stranded motorist.',foot:true,interact:true},{x:-320,z:-160,text:'Return to the motel contact.',foot:true,interact:true}]},
 {id:'recovery',name:'Vehicle Recovery',icon:'V',price:680,description:'Recover an abandoned utility truck and deliver that exact vehicle to the garage. Condition matters.',recovery:true,points:[{x:160,z:410,text:'Find and enter the marked utility truck.',recover:true},{x:-80,z:-240,text:'Deliver the recovered truck to Southbank Service.',deliver:true}]},
 {id:'photos',name:'County Photo Tour',icon:'P',price:420,description:'Visit three landmarks on foot and take a commemorative photo.',points:[{x:275,z:105,text:'Photograph the Marina waterfront.',foot:true,interact:true},{x:535,z:160,text:'Photograph the Palmetto boardwalk.',foot:true,interact:true},{x:-190,z:340,text:'Photograph the North Point skyline.',foot:true,interact:true}]},
 {id:'medical',name:'Urgent Medical Courier',icon:'+',price:780,timed:true,timeLimit:165,description:'Carry a medical package across town before the delivery window closes.',points:[{x:-80,z:80,text:'Collect the sealed package.',foot:true,interact:true},{x:410,z:-80,text:'Deliver the package to the island clinic.',foot:true,interact:true}]},
 {id:'fishing',name:'Marina Fishing',icon:'~',price:180,description:'Head to the water and reel in a catch in a timing challenge.',points:[{x:285,z:105,text:'Walk to the marked marina fishing spot.',foot:true,fish:true}]},
 {id:'nightshift',name:'Harbor Night Shift',icon:'N',price:540,description:'Make a three-stop service run through the freight district.',points:[{x:0,z:390,text:'Pick up the work order at North Point.',foot:true,interact:true},{x:160,z:338,text:'Inspect the harbor loading area.',foot:true,interact:true},{x:240,z:410,text:'Report to the final shift supervisor.',foot:true,interact:true}]}
];
sideActivities.push(...extraActivities);
const mapCategories=[['all','All'],['fuel','Fuel'],['mission','Story'],['side','Side jobs'],['service','Services'],['collect','Collectibles']];
let mapFilter='all',mapZoom=1,mapCenter={x:-4200,z:0},mapSelection=null,sideStats={},fuelAlertCar=null,fishingHits=0,fishingMisses=0,fishingStart=0;
function stationReserve(x,z){return gasStations.some(s=>Math.abs(s.x-x)<23&&Math.abs(s.z-z)<20||Math.abs(s.storeX-x)<11&&Math.abs(s.storeZ-z)<10)}
function drawProductionWorld(){
 for(const s of gasStations){
  const x=s.x,z=s.z;
  let access=null;
  for(let r of roadPaths.filter(r=>r.kind!=='service'))for(let i=1;i<r.points.length;i++){let a=r.points[i-1],b=r.points[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z+6-a[1])*dz)/(dx*dx+dz*dz),0,1),px=a[0]+t*dx,pz=a[1]+t*dz,d=Math.hypot(x-px,z+6-pz);if(!access||d<access.d)access={a,b,px,pz,d}}
  if(access){let {a,b,px,pz}=access;connectPath([a,[px,pz],b],6,'service');drawRoad([[px,pz],[x,z+6],[x,z]],6,'service')}
  box(x,.18,z,29,.08,18,'#677778');
  box(x,3.85,z-2,24,.38,7.5,'#f0ede0');box(x,4.05,z-2,24.5,.24,7.8,'#d88542');
  box(x,3.72,z-5.85,24,.28,.16,'#476f79');box(x,3.72,z+1.85,24,.28,.16,'#476f79');
  for(const a of [-9,9]){box(x+a,.26,z-2,.36,3.5,.36,'#d1d7cf');obstacles.push({x:x+a,z:z-2,w:.42,d:.42})}
  for(const a of [-5,5]){box(x+a,.26,z-2,2,.20,1.2,'#a6b6ad');box(x+a,.46,z-2,.95,1.65,.7,'#e6e6de');box(x+a,1.24,z-1.62,.72,.58,.05,'#315963');box(x+a,1.02,z-1.58,.65,.15,.06,'#efba68');box(x+a+.59,.48,z-2,.07,1.45,.1,'#263e42');obstacles.push({x:x+a,z:z-2,w:1.05,d:.78});for(let k of [-.76,.76])box(x+a+k,.48,z-2,.10,.75,.10,'#e9b663')}
  for(const a of [-12,-3,3,12])line(x+a,z+2,x+a,z+7,.28,.11,'#e3dcc1');
  // Storefront rendered only where its original footprint is clear of existing structures.
  if(!nearRoad(s.storeX,s.storeZ,9)&&!obstacles.some(o=>Math.abs(o.x-s.storeX)<o.w/2+8&&Math.abs(o.z-s.storeZ)<o.d/2+5)){
   building(s.storeX,s.storeZ,15,9,4.5,'#d1cfc0','shop');box(s.storeX,3,s.storeZ-4.62,14,.45,.10,'#d88542');
  }
  box(x+12,.26,z+6,.25,4,.25,'#e7ddd0');box(x+12,3.0,z+6,2.2,1.25,.26,'#406d77');box(x+12,3.85,z+5.82,1.75,.24,.1,'#e9ab61');for(let i=0;i<3;i++)box(x+12,3.18+i*.16,z+5.82,1.45,.08,.1,'#f4e4b9');
 }
}
function tankSize(q){return q.kind==='truck'?22:q.kind==='coupe'?13:15}
function fuelPrice(s,q,gallons){return Math.ceil(Math.min(gallons,(100-q.fuel)*tankSize(q)/100)*s.price)}
function refuel(s,gallons){
 const q=p.car;if(!q||Math.abs(q.speed)>1.2||dist(p,s)>12){notify('Park beside a fuel pump in your vehicle');return false}
 const amount=Math.min(gallons,tankSize(q)*(100-q.fuel)/100);if(amount<.02){notify('Your tank is already full');return false}
 const cost=Math.ceil(amount*s.price);if(wallet<cost){notify('Not enough cash for this amount');return false}
 return spend(cost,()=>{q.fuel=clamp(q.fuel+amount/tankSize(q)*100,0,100);fuelAlertCar=null;notify('Added '+amount.toFixed(1)+' gal · −$'+cost)})
}
function updateFuel(){
 if(!p.car)return;let q=p.car;if(q.fuel<=12&&fuelAlertCar!==q){fuelAlertCar=q;notify(q.fuel<=0?'Tank empty · Use roadside assistance':'Low fuel · Find a fuel station on your map')}
 if(q.fuel>15&&fuelAlertCar===q)fuelAlertCar=null;
}
function roadsideAssistance(){if(!p.car)return notify('Enter your vehicle first');if(Math.abs(p.car.speed)>1)return notify('Stop the vehicle first');if(p.car.fuel>15)return notify('Roadside fuel is reserved for low fuel');return spend(45,()=>{p.car.fuel=Math.min(100,p.car.fuel+3/tankSize(p.car)*100);fuelAlertCar=null;notify('Roadside assistance delivered 3 gallons')})}
function mapPoints(filter=mapFilter){
 let out=places.map(q=>({...q,category:q.kind==='gas'?'fuel':'service',symbol:q.kind==='gas'?'F':q.kind==='garage'?'G':q.kind==='home'?'H':q.kind==='business'?'$':q.kind==='wardrobe'?'W':'C'}));
 if(encounter)out.push({...encounter,category:'service',symbol:'!',description:encounter.description+' · $'+encounter.reward});out.push(...sideActivities.map(a=>({x:a.points[0].x,z:a.points[0].z,name:a.name,category:'side',symbol:a.icon,description:'Side activity · $'+a.price,activity:a.id})));
 if(!finished()){let t=target();out.push({...t,name:job().title,category:'mission',symbol:'M',description:missionText()})}
 postcards.forEach((q,i)=>{if(!collection.has(i))out.push({...q,name:'Postcard '+(i+1),category:'collect',symbol:'◇',description:'Collect on foot · $60'})});
 return out.filter(q=>filter==='all'||filter===q.category)
}
function openProductionPanel(mode,out){
 if(mode==='service'&&selectedService?.kind==='gas'){
  const s=selectedService,q=p.car,ready=q&&Math.abs(q.speed)<1.2;out.innerHTML='<h2>'+s.name+'</h2><p>Unleaded $'+s.price.toFixed(2)+' / gal · Balance $'+wallet.toLocaleString()+'</p><div class="gas-status"><strong>'+(q?(q.fuel*tankSize(q)/100).toFixed(1)+' / '+tankSize(q)+' gal':'Park at a pump')+'</strong><small>'+(q?Math.round(q.fuel)+'% remaining':'Enter a car and stop beside the station')+'</small><div class="fuelbar"><i style="width:'+(q?q.fuel:0)+'%"></i></div></div>'+panelButton('fuelFive',q?'Add up to 5 gal · $'+fuelPrice(s,q,5):'Add fuel','Refuel at the pump')+panelButton('fuelFull',q?'Fill tank · $'+fuelPrice(s,q,100):'Fill tank')+panelButton('gasSnack','Snack & water · $12','Restore stamina')+panelButton('leaveGas','Leave station');
  $('fuelFive').disabled=!ready;$('fuelFull').disabled=!ready;$('fuelFive').onclick=()=>{if(refuel(s,5))openPanel('service')};$('fuelFull').onclick=()=>{if(refuel(s,100))openPanel('service')};$('gasSnack').onclick=()=>{if(spend(12,()=>{stamina=100;notify('Stamina restored')}))openPanel('service')};$('leaveGas').onclick=closePanel;return true
 }
 if(mode==='fish'){
  fishingHits=0;fishingMisses=0;fishingStart=performance.now();out.innerHTML='<h2>Marina Fishing</h2><p>Tap Reel in when the marker is inside the green strike zone. Land three hits before three misses.</p><div class="fishmeter"><div class="fishzone"></div><i id="fishMarker"></i></div><p id="fishScore">0 / 3 hits · 0 misses</p><button id="fishReel">Reel in</button><button id="fishLeave">Put rod away</button>';
  const tick=()=>{if(modalMode!=='fish')return;let q=$('fishMarker');if(q)q.style.left=100*fishPosition()+'%';requestAnimationFrame(tick)};tick();$('fishReel').onclick=()=>{const hit=fishPosition();if(hit>=.40&&hit<=.64)fishingHits++;else fishingMisses++;$('fishScore').textContent=fishingHits+' / 3 hits · '+fishingMisses+' misses';if(fishingHits===3){closePanel();advanceSide()}else if(fishingMisses===3){closePanel();notify('The fish got away. Try again.')}};$('fishLeave').onclick=closePanel;return true
 }
 return false
}
function fishPosition(){return (Math.sin((performance.now()-fishingStart)*.0042)+1)/2}
function beginSideExtra(){
 if(sideJob.activity.recovery){const t=sideTarget();let q=spawnCar(t.x+4.2,t.z-3,0,'#bb936c','truck');q.fuel=44;q.damage=24;sideJob.recoveryCar=q;}
}
function advanceSide(){if(!sideJob)return;sideJob.index++;routeCache=null;gpsWaypoint=null;if(sideJob.index>=sideJob.activity.points.length){endSide();return}notify(sideTarget().text)}
function sideInteract(){let t=sideTarget();if(!t||dist(p,t)>12||p.car||(!t.interact&&!t.fish))return false;if(t.fish){openPanel('fish');return true}advanceSide();return true}

let ambienceOn=true,cityAmbience=null;
function startAmbience(){initMix14();if(typeof Audio==='undefined'||!ambienceOn)return;if(!cityAmbience){cityAmbience=new Audio('city-ambience.m4a');cityAmbience.loop=true;cityAmbience.volume=.22}cityAmbience.play().catch(()=>{})}
function toggleAmbience(){ambienceOn=!ambienceOn;if(ambienceOn)startAmbience();else{cityAmbience?.pause();engineAudio?.pause();mixStep14()}save(true)}
if(typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(document.hidden)cityAmbience?.pause();else if(playing&&ambienceOn)startAmbience()});
