/* Harbor City living-system simulation. All locations, people and activities are original. */
'use strict';
let policeMode='CLEAR',lastKnown=null,lastSight=-100,report=null,searchUntil=0,arrest=0,policeNavTime=0,stamina=100,sideJob=null,sideCount=0,reputation=0,collection=new Set(),ownedProperty={},businessIncome=0,lastBusinessTick=0,personalRide=null,vehicleLevel=0,selectedService=null,selectedNPC=null,graphics='AUTO',qualityScale=.78,qualityClock=0,qualityFrames=0;
const sideActivities=[
 {id:'taxi',name:'City Taxi',icon:'T',price:320,description:'Pick up a passenger and take them safely across the county.',points:[{x:0,z:0,text:'Meet the passenger in Central City.'},{x:410,z:160,text:'Drop your passenger at Palmetto Isle.'}]},
 {id:'courier',name:'Harbor Courier',icon:'C',price:450,description:'Collect a parcel and complete two local deliveries.',points:[{x:160,z:338,text:'Collect the parcel at the port.',foot:true},{x:-80,z:0,text:'Deliver the first parcel downtown.'},{x:-80,z:-240,text:'Drop off the remaining parcel at the service garage.'}]},
 {id:'trial',name:'County Time Trial',icon:'R',price:550,description:'Take any car through three checkpoints before the timer runs out.',timed:true,points:[{x:-320,z:-160,text:'Checkpoint 1 · Cypress Motel'},{x:-420,z:30,text:'Checkpoint 2 · County Garage'},{x:-386,z:145,text:'Checkpoint 3 · Cypress Road'}]},
 {id:'scenic',name:'Coastline Drive',icon:'S',price:380,description:'A relaxed drive through the city, across the causeway and along the ocean.',points:[{x:240,z:-80,text:'Reach the south causeway.'},{x:450,z:-160,text:'Reach Ocean Drive.'},{x:570,z:75,text:'Finish at the beach boulevard.'}]}
];
const places=[
 {id:'cafe',name:'Sunline Café',icon:'☕',x:80,z:80,kind:'food',description:'Food and a place to take a break.'},
 {id:'fuel',name:'Southbank Service',icon:'F',x:-80,z:-240,kind:'garage',description:'Refuel, repair, paint and upgrade your car.'},
 {id:'county',name:'Cypress Garage',icon:'G',x:-420,z:30,kind:'garage',description:'Service your car or purchase a personal vehicle.'},
 {id:'safe',name:'Cypress Motel · Room 7',icon:'H',x:-320,z:-160,kind:'home',description:'Purchase a permanent safehouse for $1,250.'},
 {id:'office',name:'Harbor Courier Office',icon:'$',x:160,z:338,kind:'business',description:'Buy the business for $3,200 and collect operating income.'},
 {id:'beach',name:'Ocean Drive Diner',icon:'☕',x:450,z:-160,kind:'food',description:'Grab a meal and recover health.'}
];
const postcards=[{x:200,z:-40},{x:-40,z:40},{x:275,z:105},{x:305,z:-200},{x:-420,z:30},{x:-386,z:145},{x:-70,z:-365},{x:-190,z:340},{x:160,z:410},{x:535,z:160},{x:570,z:75},{x:535,z:-125}];
const firstNames=['Avery','Jules','Morgan','Sam','River','Diego','Jordan','Amira','Tessa','Remy','Ellis','Maya','Casey','Ari','Riley','Milo','Lena','Noah','Zoe','Jaden'];
const surnames=['Reyes','Cole','Bennett','Park','Diaz','Shaw','Brooks','Lane','Reed','Chen','Fields','Ortiz','Hayes','West','Stone','Fox','Palmer','Roy'];
const occupations=['Dock worker','Barista','Local resident','Office worker','Student','Shop owner','Hotel employee','Delivery rider','Tourist','Mechanic'];
function initLivingCity(){
 for(let i=0;i<people.length;i++){let q=people[i];q.name=firstNames[i%firstNames.length]+' '+surnames[Math.floor(i/firstNames.length + i*3)%surnames.length];q.role=occupations[i%occupations.length];q.home={x:q.x,z:q.z};q.work={x:q.x,z:clamp(q.z+(i%2?1:-1)*rn(25,75),-235,235)};if(blocked(q.work.x,q.work.z,.6))q.work={...q.home};q.rest={x:q.x,z:clamp(q.z+(i%2?-1:1)*rn(8,35),-240,240)};if(blocked(q.rest.x,q.rest.z,.6))q.rest={...q.home};q.mood='CALM';q.waitUntil=0;q.routine=(i%3===0?'errands':'work');q.stumble=0;q.id=i;q.shape=.92+random()*.16;q.height=.92+random()*.15;q.bag=i%5===0}
 for(const p of postcards){if(blocked(p.x,p.z,.6)){let n=[...roadNodes.values()].reduce((a,b)=>dist(p,a)<dist(p,b)?a:b);p.x=n.x;p.z=n.z}}
 const patrolRoutes=[[-160,-160,160,-160,160,160,-160,160],[-240,0,240,0,240,80,-240,80],[410,-80,450,-160,535,-125,570,-40,570,75,535,160,410,160,402,65]];
 for(let i=0;i<patrolRoutes.length;i++){let a=patrolRoutes[i],path=[];for(let j=0;j<a.length;j+=2)path.push({x:a[j],z:a[j+1]});let start=path[0],next=path[1],heading=angle(start,next);cops.push({x:start.x+Math.cos(heading)*3,z:start.z-Math.sin(heading)*3,a:heading,col:'#263b54',kind:'police',speed:6,damage:0,patrol:path,patrolIndex:1,state:'PATROL',id:'P'+i})}
}
function hasSight(a,b,max=55){let d=dist(a,b);if(d>max)return false;let n=Math.ceil(d/4);for(let i=1;i<n;i++){let t=i/n;if(blocked(lerp(a.x,b.x,t),lerp(a.z,b.z,t),.04))return false}return true}
function recordIncident(amount){
 witness=elapsed;const witnesses=people.filter(q=>dist(q,p)<36&&hasSight(q,p,36)&&q.stumble<=0),seen=cops.some(q=>hasSight(q,p,48));
 for(let q of people)if(dist(q,p)<26){q.panic=Math.max(q.panic||0,5);q.mood=dist(q,p)<13?'ALARMED':'CONCERNED'}
 if(heat>0||seen){heat=clamp(heat+amount,0,5);lastKnown={x:p.x,z:p.z};lastSight=elapsed;policeMode='PURSUIT';report=null;return}
 if(witnesses.length||amount>=.6){let caller=witnesses.sort((a,b)=>dist(a,p)-dist(b,p))[0];if(caller){caller.mood='REPORTING';caller.reportUntil=elapsed+2.5;caller.panic=2}
 if(report){report.amount=clamp(report.amount+amount,0,5);report.x=p.x;report.z=p.z}else report={x:p.x,z:p.z,amount,ready:elapsed+3.0,caller:caller?.name||'Nearby caller'};
 policeMode='REPORTING';notify('Witness calling dispatch');
 }
}
function kickPolice(level){heat=Math.max(heat,level);lastKnown={x:p.x,z:p.z};lastSight=elapsed;searchUntil=0;report=null;policeMode='DISPATCH';spawnTimer=0;arrest=0}
function clearPolice(removeResponders=false){heat=0;report=null;lastKnown=null;policeMode='CLEAR';lastSight=-100;arrest=0;searchUntil=0;cops=cops.filter(q=>typeof q.id==='string'&&q.id.startsWith('P'));for(let q of cops){q.state='PATROL';q.nav=null}}
function nearestPolice(){return cops.filter(q=>q.state!=='PATROL').reduce((best,q)=>!best||dist(q,p)<dist(best,p)?q:best,null)}
function patrolTarget(q){if(!q.patrol){const near=[...roadNodes.values()].sort((a,b)=>dist(q,a)-dist(q,b)).slice(0,6);q.patrol=near.length?near:[{x:0,z:0},{x:80,z:0}];q.patrolIndex=0}let goal=q.patrol[q.patrolIndex%q.patrol.length];if(dist(q,goal)<9){q.patrolIndex=(q.patrolIndex+1)%q.patrol.length;goal=q.patrol[q.patrolIndex]}return goal}
function policeGoal(q,goal,dt){if(!goal)return;let d=dist(q,goal),direct=hasSight(q,goal,70);if(!direct){if(!q.nav||elapsed>(q.navUntil||0)){q.nav=gpsPath(q,goal).slice(1);q.navUntil=elapsed+2.2}while(q.nav?.length>1&&dist(q,q.nav[0])<10)q.nav.shift();if(q.nav?.length)goal=q.nav[0]}
 const a=angle(q,goal),delta=wrap(a-q.a),next=q.a+delta*Math.min(1,dt*2.5);
 if(!bodyBlock(q,q.x,q.z,next))q.a=next;
 let max=q.state==='PATROL'?8.2:q.state==='SEARCH'?10.5:14.5+Math.ceil(heat)*1.1;
 let brake=Math.abs(delta)>.65||d<5||nearbyBodies(q,q.x,q.z,7).some(c=>dist(c,q)<5.5&&Math.abs(wrap(angle(q,c)-q.a))<.3);
 // A slow-moving patrol drives the road network and brakes for solid bodies.
 q.speed=clamp(q.speed+dt*(brake?-11:4.8),0,max);if(q.speed>.08)moveEntity(q,Math.sin(q.a)*q.speed*dt,Math.cos(q.a)*q.speed*dt);
 if(brake&&q.speed<.2&&d>9&&q.state!=='PATROL'){if(elapsed>(q.navUntil||0))q.nav=null}
}
function updatePolice(dt){
 if(report&&elapsed>=report.ready){heat=clamp(Math.max(1,heat+report.amount),0,5);lastKnown={x:report.x,z:report.z};lastSight=elapsed;report=null;policeMode='DISPATCH';spawnTimer=0;notify('Dispatch: incident reported')}
 if(heat>0&&!lastKnown)kickPolice(heat);
 if(heat>0){
  const seen=cops.some(q=>hasSight(q,p,54));if(seen){lastKnown={x:p.x,z:p.z};lastSight=elapsed;searchUntil=0;policeMode='PURSUIT'}
  else if(elapsed-lastSight>5.5){if(policeMode!=='SEARCH'){policeMode='SEARCH';searchUntil=elapsed+17+heat*4;notify('Police are searching the area')}if(elapsed>=searchUntil){clearPolice();notify('Police search ended')}}
  if(heat>0){spawnTimer-=dt;const responders=cops.filter(q=>q.state!=='PATROL').length;if(spawnTimer<=0&&responders<Math.ceil(heat)+1&&policeMode!=='SEARCH'){copSpawn();spawnTimer=5.5;policeMode=seen?'PURSUIT':'DISPATCH'}}
 }
 for(let q of cops){if(heat<=0&&dist(q,p)>650)continue;q.state=heat<=0?'PATROL':hasSight(q,p,54)?'PURSUIT':policeMode==='SEARCH'?'SEARCH':'RESPOND';let goal=q.state==='PATROL'?patrolTarget(q):q.state==='PURSUIT'?p:lastKnown;
  if(q.state==='SEARCH'&&goal){if(!q.searchPoint||dist(q,q.searchPoint)<8||elapsed>(q.searchAt||0)){let spots=[...roadNodes.values()].filter(n=>dist(n,lastKnown)<90);q.searchPoint=spots.length?pick(spots):lastKnown;q.searchAt=elapsed+9}goal=q.searchPoint}
  policeGoal(q,goal,dt);
 }
 if(heat>0){let officer=nearestPolice(),close=officer&&dist(officer,p)<6,still=p.car?Math.abs(p.car.speed)<1:Math.hypot(stick.x,stick.y)<.12&&!keys.w&&!keys.a&&!keys.s&&!keys.d;
  if(close&&still)arrest+=dt*.46;else arrest=Math.max(0,arrest-dt*.4);
  if(arrest>=1){dead=true;openPanel('busted');return}
  if(!cover9&&close&&heat>=4&&!still&&dist(officer,p)<3.5)p.health=Math.max(1,p.health-dt*3);
 }else arrest=0;
}
function surrender(){if(heat<=0||!nearestPolice()||dist(nearestPolice(),p)>9){notify('No nearby responding officer');return}if(p.car)p.car.speed=0;arrest=1;dead=true;openPanel('busted')}
function npcStep(q,dt){
 q.panic=Math.max(0,(q.panic||0)-dt);q.stumble=Math.max(0,(q.stumble||0)-dt);
 if(q.stumble>0){q.mood='RECOVERING';return}
 if(q.trip)return enter19(q,dt);
 if(dist(q,p)<60&&avoid13(q,dt))return;
 if(q.reportUntil&&elapsed<q.reportUntil){q.mood='REPORTING';q.a=angle(q,p);return}
 if(q.loop&&q.panic<=0)return residentStep17(q,dt);
 let goal,sp=q.speed||1.3;if(q.panic>0){q.mood='ALARMED';q.a=angle(p,q);sp*=2.1}
 else{q.mood='CALM';let home=day<7||day>21;goal=home?q.home:day<17&&q.routine==='work'?q.work:q.rest;if(!goal)goal=q.home||q;
  if(dist(q,p)<1.7&&!p.car){q.a=angle(q,p);q.mood='SOCIAL';return}
  if(elapsed<q.waitUntil){q.mood='WAITING';return}
  if(dist(q,goal)<2){q.waitUntil=elapsed+rn(4,13);q.mood=home?'RESTING':'LOITERING';return}
  if(dist(q,p)<64)sp=walk13(q,goal,sp,dt);else q.a+=wrap(angle(q,goal)-q.a)*Math.min(1,dt*4);
  let approach=nearbyBodies(q,q.x,q.z,6).some(c=>c.kind&&Math.abs(c.speed)>2&&dist(c,q)<5);if(approach){q.mood='WAITING';q.waitUntil=elapsed+.8;return}
 }
 if(!moveEntity(q,Math.sin(q.a)*sp*dt,Math.cos(q.a)*sp*dt)){q.a+=PI*.6;q.waitUntil=elapsed+.35}
 q.step+=dt*sp*4.35;
}
function trafficRed(q){if(q.traffic||Math.abs(q.x)>250||Math.abs(q.z)>250)return false;let alongZ=Math.abs(Math.cos(q.a))>.6,coord=alongZ?q.z:q.x,dir=(alongZ?Math.cos(q.a):Math.sin(q.a))>0?1:-1,next=dir>0?Math.ceil(coord/80)*80:Math.floor(coord/80)*80,d=Math.abs(next-coord);if(d<9||d>23)return false;let cross=alongZ?q.x:q.z,offset=Math.round(cross/80)*.9+Math.round(next/80)*.7,green=((elapsed+offset)%18+18)%18<9;return alongZ?!green:green}
function sideTarget(){if(!sideJob)return null;let t=sideJob.activity.points[sideJob.index];if(t?.recover&&sideJob.recoveryCar)return {...t,x:sideJob.recoveryCar.x,z:sideJob.recoveryCar.z};return t}
function startSide(id){if(interior){notify('Exit the building first');return false}if(sideJob){notify('Finish or cancel your current activity first');return false}if(missionStage>0&&!finished()){notify('Finish the current story mission first');return false}if(heat>0){notify('Wait until the police search ends');return false}let activity=sideActivities.find(a=>a.id===id);if(!activity)return false;sideJob={activity,index:0,start:elapsed,deadline:activity.timed?elapsed+(activity.timeLimit||140):0,passenger:null};beginSideExtra();gpsWaypoint=null;routeCache=null;notify(activity.name+' · '+activity.points[0].text);return true}
function endSide(failed=false){if(!sideJob)return;let j=sideJob,a=j.activity,reward=a.price;if(a.recovery&&j.recoveryCar)reward=Math.max(200,Math.round(a.price*(1-Math.max(0,j.recoveryCar.damage-24)/100)));sideJob=null;if(!failed){wallet+=reward;sideCount++;reputation+=a.id==='trial'?45:25;sideStats[a.id]=(sideStats[a.id]||0)+1;notify(a.name+' complete · +$'+reward);save(true)}else notify(a.name+' cancelled');if(j.recoveryCar&&j.recoveryCar!==p.car&&!j.recoveryCar.owner)cars=cars.filter(q=>q!==j.recoveryCar);gpsWaypoint=null;routeCache=null}
function updateSide(){
 if(!sideJob)return;if(sideJob.deadline&&elapsed>sideJob.deadline){endSide(true);return}
 let t=sideTarget();if(!t||dist(p,t)>12)return;if(t.interact||t.fish)return;
 if(t.recover){if(p.car!==sideJob.recoveryCar)return;advanceSide();return}
 if(t.deliver&&(p.car!==sideJob.recoveryCar||Math.abs(p.car.speed)>2))return;
 if(t.foot&&p.car)return;if(!t.foot&&!p.car)return;
 if(sideJob.activity.id==='taxi'&&sideJob.index===0){sideJob.passenger={name:'Taxi passenger',car:p.car};notify('Passenger boarded')}
 if(sideJob.activity.id==='taxi'&&sideJob.index>0&&p.car!==sideJob.passenger?.car)return;
 advanceSide();
}
function updateEconomy(dt){if(!p.car&&(keys.shift||keys.sprint)&&Math.hypot(stick.x,stick.y)+Number(!!(keys.w||keys.a||keys.s||keys.d))>.12)stamina=Math.max(0,stamina-dt*12);else stamina=Math.min(100,stamina+dt*14);
 if(ownedProperty.office&&elapsed-lastBusinessTick>70){lastBusinessTick=elapsed;businessIncome+=120;notify('Courier office earned $120')}
 if(!p.car){postcards.forEach((q,i)=>{if(!collection.has(i)&&dist(p,q)<1.8){collection.add(i);wallet+=60;reputation+=8;notify('Harbor postcard '+collection.size+'/'+postcards.length+' · +$60');save(true)}})}
}
function nearestPlace(){const shop=local17(p.x,p.z,5.5);if(shop)return shop;return places.filter(q=>dist(q,p)<(q.kind==='gas'?12:10)).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null}
function nearestPerson(){return people.filter(q=>dist(q,p)<3.3&&q.stumble<=0).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null}
function nearInteraction(){let access=prompt18();if(access)return access;if(interior)return roomHint();if(encounter&&!p.car&&dist(encounter,p)<7)return 'HELP';let t=sideTarget();if(t&&!p.car&&dist(p,t)<12&&(t.interact||t.fish))return t.fish?'FISH':'WORK';const n=nearestPolice();return heat>0&&n&&dist(n,p)<9?'SURRENDER':nearestPlace()?'VISIT':!p.car&&nearestPerson()?'TALK':p.car?'HORN':'USE'}
function interact(){if(!playing||paused||scene||dead)return;if(use18()||roomInteract()||collectEncounter())return;if(nearInteraction()==='SURRENDER'){surrender();return}if(sideInteract())return;let place=nearestPlace();if(place){selectedService=place;openPanel('service');return}if(!p.car){let q=nearestPerson();if(q){selectedNPC=q;openPanel('person');return}}if(p.car)return horn14();notify('Find a shop, contact or pedestrian nearby')}
function spend(n,fn){if(wallet<n){notify('Not enough money');return false}wallet-=n;fn();save(true);return true}
function garageCar(kind,cost,color){if(personalRide&&wallet<cost){notify('Not enough money');return}spend(cost,()=>{if(personalRide&&!personalRide.owner)cars=cars.filter(c=>c!==personalRide);let q=selectedService||places[1],spot={x:q.x+5,z:q.z+4};if(blocked(spot.x,spot.z,2))spot={x:q.x-5,z:q.z-4};personalRide=spawnCar(spot.x,spot.z,0,color,kind);personalRide.personal=true;vehicleLevel=0;notify('Personal vehicle purchased · Waiting outside')})}
function navigatePlace(place){gpsWaypoint={x:place.x,z:place.z};routeCache=null;closePanel();notify('GPS set · '+place.name)}
function panelButton(id,label,subtitle=''){return '<button id="'+id+'">'+label+(subtitle?'<small>'+subtitle+'</small>':'')+'</button>'}
function openLivingPanel(mode,out){
 if(mode==='activities'){out.innerHTML='<h2>Activities</h2><p>Earn cash and reputation outside the story. '+sideCount+' jobs completed.</p>'+sideActivities.map(a=>panelButton('side-'+a.id,a.name+' · $'+a.price,a.description+(sideStats[a.id]?' · Completed '+sideStats[a.id]+'×':''))).join('')+(sideJob?panelButton('cancelSide','Cancel current activity'):'' )+panelButton('backPhone','Back to phone');
 for(let a of sideActivities)$('side-'+a.id).onclick=()=>{closePanel();startSide(a.id)};if(sideJob)$('cancelSide').onclick=()=>{closePanel();endSide(true)};$('backPhone').onclick=()=>openPanel('phone');return true}
 if(mode==='directory'){out.innerHTML='<h2>City directory</h2><p>Choose a destination to set your GPS.</p>'+places.map(q=>panelButton('place-'+q.id,q.name,q.description)).join('')+panelButton('backPhone','Back to phone');for(let q of places)$('place-'+q.id).onclick=()=>navigatePlace(q);$('backPhone').onclick=()=>openPanel('phone');return true}
 if(mode==='profile'){out.innerHTML='<h2>'+p.name+'</h2><div class="profile-grid"><div><small>Cash</small><strong>$'+wallet.toLocaleString()+'</strong></div><div><small>Reputation</small><strong>'+reputation+'</strong></div><div><small>Side jobs</small><strong>'+sideCount+'</strong></div><div><small>Postcards</small><strong>'+collection.size+' / '+postcards.length+'</strong></div><div><small>Properties</small><strong>'+Object.keys(ownedProperty).length+'</strong></div><div><small>Business funds</small><strong>$'+businessIncome+'</strong></div></div>'+panelButton('collectIncome','Collect business income')+panelButton('callRide','Locate personal vehicle',personalRide?'Set GPS to your owned car':'Buy a vehicle at a garage')+panelButton('backPhone','Back to phone');$('collectIncome').onclick=()=>{closePanel();wallet+=businessIncome;notify('Collected $'+businessIncome);businessIncome=0;save(true)};$('callRide').onclick=()=>{closePanel();if(!personalRide)return notify('No personal vehicle yet');gpsWaypoint={x:personalRide.x,z:personalRide.z};routeCache=null;notify('Personal vehicle marked')};$('backPhone').onclick=()=>openPanel('phone');return true}
 if(mode==='person'){let q=selectedNPC;let lines=q.panic>0?['Please, just leave me alone.']:q.loop?[remember19(q)+chat17(q)]:q.role==='Tourist'?['I’m headed for the beach. The island is beautiful this time of day.']:q.role==='Dock worker'?['Long shift at the harbor today. I just want to get home.']:q.role==='Mechanic'?['Keep those tires and your fuel in good shape. The county roads are rough.']:['Hey, how’s it going?','It’s a busy day in Harbor City.','I’m headed out. See you around.'];out.innerHTML='<h2>'+q.name+'</h2><p>'+q.role+' · '+(q.panic>0?'Alarmed':q.mood.toLowerCase())+'</p><div class="npc-dialogue">“'+pick(lines)+'”</div>'+panelButton('bye','End conversation');$('bye').onclick=closePanel;return true}
 if(mode==='service'){let q=selectedService;if(!q)return false;out.innerHTML='<h2>'+q.name+'</h2><p>'+q.description+' · Cash $'+wallet.toLocaleString()+'</p>';let action=(id,fn)=>{$(id).onclick=()=>{closePanel();fn()}};if(q.kind==='food'){out.innerHTML+=panelButton('meal','Order a meal · $25','Restore health and stamina')+panelButton('drink','Get a coffee · $8','Restore stamina');action('meal',()=>spend(25,()=>{p.health=Math.min(100,p.health+35);stamina=100;notify('Feeling refreshed')}));action('drink',()=>spend(8,()=>{stamina=100;notify('Stamina restored')}))}
 if(q.kind==='garage'){out.innerHTML+=panelButton('repair','Repair and refuel · $80','Available in your vehicle')+panelButton('upgrade','Upgrade personal vehicle · $450','Improved acceleration and handling')+panelButton('buyCoupe','Purchase coupe · $950','Personal sport vehicle')+panelButton('buyTruck','Purchase utility truck · $1,250','Personal vehicle');action('repair',()=>{if(!p.car||Math.abs(p.car.speed)>1)return notify('Park in your vehicle first');spend(80,()=>{healDamage22(p.car);p.car.fuel=100;notify('Vehicle serviced')})});action('upgrade',()=>{if(!personalRide||p.car!==personalRide)return notify('Bring your own vehicle');if(vehicleLevel>=3)return notify('Maximum upgrade level');spend(450,()=>{vehicleLevel++;notify('Performance upgrade level '+vehicleLevel)})});action('buyCoupe',()=>garageCar('coupe',950,'#b94f3e'));action('buyTruck',()=>garageCar('truck',1250,'#637c86'))}
 if(q.kind==='home'){out.innerHTML+=ownedProperty.safe?panelButton('rest','Rest & save','Restore health and advance time'):panelButton('buyHouse','Purchase Room 7 · $1,250','Permanent safehouse');action(ownedProperty.safe?'rest':'buyHouse',()=>{if(ownedProperty.safe){p.health=100;stamina=100;day=(day+6)%24;save();notify('Rested and saved')}else spend(1250,()=>{ownedProperty.safe=true;reputation+=25;notify('Safehouse acquired')})})}
 if(q.kind==='business'){out.innerHTML+=ownedProperty.office?panelButton('collect','Collect earnings · $'+businessIncome):panelButton('buyBusiness','Purchase courier office · $3,200','$120 generated periodically while playing');action(ownedProperty.office?'collect':'buyBusiness',()=>{if(ownedProperty.office){wallet+=businessIncome;notify('Collected $'+businessIncome);businessIncome=0;save(true)}else spend(3200,()=>{ownedProperty.office=true;lastBusinessTick=elapsed;notify('Business acquired')})})}
 out.insertAdjacentHTML('beforeend',panelButton('leaveService','Leave'));$('leaveService').onclick=closePanel;return true}
 if(mode==='settings'){out.innerHTML='<h2>Game settings</h2><p>Ultra uses longer sightlines and higher resolution; performance depends on your device.</p>'+panelButton('advanced26','Advanced display')+panelButton('aerial16','Camera · '+(aerial16?'Overhead':'3D'),'Overhead shows cutaway rooms, entrances and roads. Tap TOP for 3D.')+panelButton('lighting10','Lighting · '+looks10[look10],'Cycle through Live, Golden hour, Night, Noon and Dawn. The game clock keeps running.')+['AUTO','LOW','HIGH','ULTRA'].map(g=>panelButton('gfx-'+g,g+(graphics===g?' · Selected':''),g==='AUTO'?'Balances frame rate and detail.':g==='LOW'?'Lower resolution for smoother gameplay.':g==='HIGH'?'High quality materials, building shadows and distance.':'Maximum viewport quality and long sightlines; adaptive 60 FPS target.')).join('')+panelButton('blur9','Motion blur · '+(blur9?'ON':'OFF'),'Driving at speed on Auto, High and Ultra')+panelButton('ambienceToggle','City audio · '+(ambienceOn?'ON':'OFF'),'Spatial engines, footsteps, weather and street sounds. Use headphones for direction.')+panelButton('homeInfo','Add to your Home Screen','On iPhone, open the Site in Safari, tap Share, then Add to Home Screen.')+panelButton('backPhone','Back to phone');for(let g of ['AUTO','LOW','HIGH','ULTRA'])$('gfx-'+g).onclick=()=>{graphics=g;qualityScale=1;save(true);openPanel('settings')};$('advanced26').onclick=()=>edit26(out);$('aerial16').onclick=()=>{auto16=false;aerial16=!aerial16;openPanel('settings')};$('lighting10').onclick=()=>{look10=(look10+1)%looks10.length;if(shadowState)shadowState.last=-100;save(true);openPanel('settings')};$('blur9').onclick=()=>{blur9=!blur9;save(true);openPanel('settings')};$('ambienceToggle').onclick=()=>{toggleAmbience();openPanel('settings')};$('homeInfo').onclick=()=>notify('Use your browser’s Add to Home Screen option');$('backPhone').onclick=()=>openPanel('phone');return true}
 return false;
}
function livingSave(){return {ambienceOn,reputation,sideCount,sideStats,collection:[...collection],ownedProperty,businessIncome,vehicleLevel,graphics,visual:visualSave(),stamina,personalRide:personalRide?{modelId:personalRide.modelId,x:personalRide.x,z:personalRide.z,a:personalRide.a,col:personalRide.col,kind:personalRide.kind,fuel:personalRide.fuel,damage:personalRide.damage,crush22:zones22(personalRide).slice()}:null}}
function livingLoad(s){let v=s.living||{};ambienceOn=v.ambienceOn??true;if(!ambienceOn)cityAmbience?.pause();reputation=v.reputation||0;sideCount=v.sideCount||0;sideStats=v.sideStats||{};collection=new Set(v.collection||[]);ownedProperty=v.ownedProperty||{};businessIncome=v.businessIncome||0;vehicleLevel=v.vehicleLevel||0;graphics=['AUTO','LOW','HIGH','ULTRA'].includes(v.graphics)?v.graphics:'AUTO';visualLoad(v.visual);stamina=v.stamina??100;sideJob=null;lastBusinessTick=elapsed;if(personalRide)cars=cars.filter(c=>c!==personalRide);personalRide=null;if(v.personalRide){let q=v.personalRide;personalRide=spawnCar(q.x,q.z,q.a,q.col,q.kind);if(modelFor(q))assignModel(personalRide,q.modelId);personalRide.personal=true;personalRide.fuel=q.fuel??100;restoreDamage22(personalRide,q)}clearPolice(true)}
