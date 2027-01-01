'use strict';
/* Generation 7: original regional expansion, interior simulation and character progression. */
const regionTowns=[
 {id:'oak',name:'Oakridge',x:-1700,z:30,theme:'farm'},
 {id:'ridge',name:'Red Bluff',x:-3600,z:30,theme:'industrial'},
 {id:'lake',name:'Silverlake',x:-5500,z:30,theme:'lake'},
 {id:'west',name:'Westhaven',x:-7700,z:30,theme:'town'},
 {id:'north',name:'Pine Ridge',x:-3600,z:2300,theme:'forest'},
 {id:'south',name:'Sunset Valley',x:-5500,z:-2300,theme:'farm'}
];
const generationOutfits=[
 {id:'classic',name:'Classic',colors:[['#e0d9c3','#263c4b'],['#457b78','#192a3a']],cost:0},
 {id:'street',name:'Streetwear',colors:[['#333d4b','#a99a7e'],['#985a57','#303b49']],cost:85},
 {id:'coast',name:'Coastal linen',colors:[['#ddd5ba','#80765e'],['#e6bd9f','#695a52']],cost:120},
 {id:'work',name:'Work jacket',colors:[['#815f43','#354352'],['#627b80','#394958']],cost:95},
 {id:'night',name:'Evening wear',colors:[['#29323c','#20272e'],['#653c59','#292936']],cost:220}
];
let gen={version:7,trust:50,choice:null,outfits:['classic','classic'],ownedOutfits:['classic'],properties:{},events:0,wheel:'silver',paint:null,travel:0};
let interior=null,encounter=null,nextEncounter=40,nextRegionalPay=0,engineAudio=null,sceneVoice=null;
const roomTypes=['food','gas','garage','home','business','wardrobe','market','hospital','club'];
const rooms=Object.fromEntries(roomTypes.map((kind,i)=>[kind,{kind,x:1100+i*55,z:1100,w:23,d:20}]));
function closestOpen(x,z,r=.65){for(let radius of [0,2,4,6,9,13,18])for(let i=0;i<(radius?16:1);i++){let a=i*TAU/16,xx=x+Math.cos(a)*radius,zz=z+Math.sin(a)*radius;if(!blocked(xx,zz,r))return {x:xx,z:zz}}return null}
function drawRegionalWorld(){
 buildCoast();
  // Preserve unique, original landmarks; service areas have clear pedestrian spaces.
 for(let i=0;i<regionTowns.length;i++){let t=regionTowns[i];districtPins.push({x:t.x,z:t.z+75,name:t.name.toUpperCase()});
  let c=t.theme==='forest'?'#829a81':t.theme==='industrial'?'#92a0a0':'#c7bda7';
  for(let dx of [-110,-70,-30,30,70,110])for(let dz of [-63,63]){let x=t.x+dx,z=t.z+dz;if(coastRoad(x,z,18))continue;box(x,.05,z,29,.14,25,'#aabbab');building(x,z,22,19,t.theme==='industrial'?10:6+(Math.abs(dx)%3),c,t.theme==='industrial'?'warehouse':'shop');}
  for(let side of [-1,1])for(let k=0;k<5;k++){let x=t.x+side*(35+k*34);lamp(x,t.z+17);}
  parking(t.x,t.z+38,40,29);box(t.x,1.1,t.z+23,4.8,1.2,.25,'#e0d7ba');box(t.x,2.32,t.z+23,5,.13,.4,'#3d6f76');box(t.x,0,t.z+23,.15,1.2,.3,'#52696a');
  places.push({id:'region-'+t.id,name:t.name+' General Store',x:t.x+11,z:t.z+17,kind:'market',icon:'C',description:'Groceries, supplies and a local rest stop.'});
  if(i!==0){places.push({id:'stay-'+t.id,name:t.name+' Lodge',x:t.x-19,z:t.z+17,kind:'home',icon:'H',description:'Purchase a regional residence.',regional:true,cost:2100+i*350});}
 }
 // Roadside stations are spread across the new highway.
 for(let i of [0,2,3]){let t=regionTowns[i],s={id:'gas-'+t.id,name:t.name+' Fuel & Market',x:t.x+210,z:t.z+25,storeX:t.x+226,storeZ:t.z+44,price:3.19+i*.11,kind:'gas',icon:'fuel',description:'Fuel, snacks and regional rest stop'};gasStations.push(s);places.push(s)}
 places.push({id:'wardrobe',name:'Marina Outfitters',x:160,z:80,kind:'wardrobe',icon:'C',description:'Purchase outfits for Kai and Nina.'},{id:'island-home',name:'Palmetto Beach Condo',x:535,z:160,kind:'home',icon:'H',description:'Buy a coastal residence for $4,800.',regional:true,cost:4800},{id:'freight-business',name:'Freight Logistics',x:240,z:410,kind:'business',icon:'$',description:'Buy a freight business and collect regular operating income.',regional:true,cost:6500});
}
function roomObstacle(x,z,w,d){obstacles.push({x,z,w,d})}
function drawInteriors(){
 for(let r of Object.values(rooms)){let {x,z,w,d,kind}=r;landRects.push([x-w/2,z-d/2,w,d]);box(x,-.15,z,w,.22,d,'#b9a68c');box(x,.07,z,w,.08,d,kind==='garage'?'#707b80':'#c0b9a8');
  for(let k=-10;k<=10;k+=2)line(x+k,z-9,x+k,z+9,.16,.025,'#9d978a');
  for(let [xx,zz,ww,dd] of [[x-w/2,z,.35,d],[x+w/2,z,.35,d],[x,z+d/2,w,.35],[x-6.5,z-d/2,9,.35],[x+6.5,z-d/2,9,.35]]){box(xx,.10,zz,ww,4,dd,'#d2c9b6');roomObstacle(xx,zz,ww,dd)}
  box(x,.16,z-d/2+.5,3.5,.08,.8,'#559c86');box(x,2.7,z-d/2+.26,3.4,.5,.1,'#438776');
  const counter=(xx,zz,ww,dd,col='#816b57')=>{box(xx,.14,zz,ww,1.05,dd,col);box(xx,1.19,zz,ww+.14,.11,dd+.14,'#b7a98e');roomObstacle(xx,zz,ww,dd)};
  if(kind==='hospital'){counter(x,z+6,10,1.6,'#89c4c3');for(let u of [-7,7])for(let v of [-2,3]){counter(x+u,z+v,2.3,3.5,'#d0e6ef');box(x+u,1.31,z+v,2.32,.12,3.5,'#d4f4f0');box(x+u,1.44,z+v+1,1.8,.17,.72,'#ffffff')}box(x,1.6,z+9.7,.54,2.1,.14,'#df565b');box(x,2.36,z+9.6,2.1,.54,.22,'#df565b')}
  else if(kind==='club'){counter(x,z+6,10,1.6,'#624e9c');for(let i=-4;i<=4;i++)for(let j=-4;j<=3;j++)box(x+i,.17,z+j,.95,.03,.95,['#974694','#4f4f9f','#29a1a2','#df8575'][(i+j+8)%4]);for(let u of [-7,7])counter(x+u,z,2.4,9,'#682844')}
  else if(kind==='garage'){counter(x-7,z+5,5,2,'#455c63');for(let j=0;j<3;j++){box(x+j*3-3,.15,z+4,1.2,.22,6,'#cda767');box(x+j*3-3,.37,z+4,.20,.95,5.8,'#53666b')}for(let side of [-1,1]){box(x+side*8,.15,z-1,1.2,1.6,2.2,'#9b4847');roomObstacle(x+side*8,z-1,1.2,2.2)}}
  else if(kind==='home'){counter(x-6,z+4,3.8,2.7,'#736650');box(x-6,1.22,z+4,3.6,.28,2.5,'#d8d6c8');box(x-6,1.50,z+4.75,3.1,.16,.7,'#f2e9d8');counter(x+6,z+4,4,1.3,'#738c87');box(x, .17,z+1,5,.06,3,'#b57c65');counter(x-7,z-3,1.9,1.7);}
  else{counter(x,z+6,10,1.6);box(x+2,1.3,z+5.8,.72,.65,.32,'#293d47');box(x+2,1.78,z+5.65,.6,.33,.1,'#4e7c85');for(let side of [-1,1])for(let j=0;j<3;j++){let xx=x+side*7,zz=z-2+j*3;counter(xx,zz,2.9,1.3,kind==='food'?'#a69072':'#6e7d83');if(kind!=='food'){for(let k=0;k<5;k++)box(xx-1.1+k*.50,1.31,zz,.32,.54,.40,['#ca835d','#a3b4ae','#658f9a','#d3b16c','#a46f76'][k])}else for(let off of [-1,1]){box(xx,.16,zz+off*1.0,.62,.58,.6,'#6c8e84');box(xx,.74,zz+off*1.1,.63,.56,.13,'#6c8e84')}}}
  for(let j=-1;j<=1;j++){box(x+j*6,3.87,z+3,2.6,.15,.4,'#f6e4b5');box(x+j*6,3.87,z-3,2.6,.15,.4,'#f6e4b5')}
 }
}
function initGeneration(){
 chars[0].height=1.08;chars[1].height=1.00;chars[1].shape=.94;
 for(let i=0;i<people.length;i++){people[i].styleIndex=i%5;people[i].gait=0;people[i].skinDetail=i%4;}
 for(let i=0;i<regionTowns.length;i++){let t=regionTowns[i];for(let j=0;j<5;j++){let a={x:t.x-35+j*17,z:t.z+12+(j%2)*14,a:PI,shirt:npcColors[(i+j)%npcColors.length],pants:'#344950',skin:['#d6ab8c','#9d654d','#bd8a6b'][j%3],hair:'#392e29',step:0,speed:1.2,panic:0,name:firstNames[(i*3+j)%firstNames.length]+' '+surnames[(i+j)%surnames.length],role:occupations[(i+j)%occupations.length],mood:'CALM',home:{x:t.x-35+j*17,z:t.z+12},work:{x:t.x-35+j*17,z:t.z+25},rest:{x:t.x-35+j*17,z:t.z+34},routine:'work',waitUntil:0,height:.97+j*.018,shape:.95+j*.025,styleIndex:j};if(!blocked(a.x,a.z,.4))people.push(a)}
  spawnCar(t.x+15,t.z-16,PI/2,carColors[i%carColors.length],'coupe');let q=spawnCar(t.x+35,t.z+4,PI/2,'#a0a9ae','sedan',true);q.cruise=21;q.speed=14;let next=regionTowns[(i+1)%regionTowns.length];let track=gpsPath(t,next).slice(1,-1).map(n=>[n.x,n.z]);q.traffic={path:track.concat(track.slice(1,-1).reverse()),idx:1};if(i<4){let path=[{x:t.x-100,z:t.z+4},{x:t.x+180,z:t.z+4},{x:t.x+180,z:t.z-4},{x:t.x-100,z:t.z-4}];cops.push({x:t.x-95,z:t.z+4,a:PI/2,col:'#263b54',kind:'police',speed:6,damage:0,patrol:path,patrolIndex:1,state:'PATROL',id:'PR'+i});}}
 // Four authored activities, including long-distance regional routes.
 sideActivities.push(
 {id:'cleanup',name:'Beach Cleanup',icon:'B',price:390,description:'Collect litter at three coastal locations.',points:[{x:275,z:105,text:'Collect bags at Marina Beach.',interact:true,foot:true},{x:285,z:-120,text:'Clear the shoreline.',interact:true,foot:true},{x:305,z:-200,text:'Drop off the last bag.',interact:true,foot:true}]},
 {id:'relief',name:'Community Relief Run',icon:'+',price:1700,description:'Deliver supplies to three regional neighborhoods.',points:[{x:-1700,z:30,text:'Collect supplies in Oakridge.',interact:true,foot:true},{x:-3600,z:30,text:'Deliver to Red Bluff.',interact:true,foot:true},{x:-5500,z:30,text:'Finish the route in Silverlake.',interact:true,foot:true}]},
 {id:'countyfreight',name:'County Line Freight',icon:'F',price:2100,description:'Drive a long-haul delivery across the expanded county.',points:[{x:-1700,z:30,text:'Pick up freight on the Oakridge highway.'},{x:-3600,z:30,text:'Reach the Red Bluff checkpoint.'},{x:-7700,z:30,text:'Deliver the cargo to Westhaven.'}]},
 {id:'ridgewalk',name:'Pine Ridge Ranger',icon:'R',price:780,description:'Visit marked trail stations and check their condition.',points:[{x:-3600,z:2300,text:'Check in with the ranger.',foot:true,interact:true},{x:-3635,z:2320,text:'Inspect the trail sign.',foot:true,interact:true},{x:-3570,z:2322,text:'Return the trail report.',foot:true,interact:true}]});
 story.push(
 {title:'Crosswind',district:'Oakridge',x:-1700,z:30,pay:3200,brief:[['Mara','Kai, Nina. There is a whole county beyond the city. Meet my contact in Oakridge. This time, you decide who gets the evidence.'],['Kai','No more being told what to do.'],['Nina','We make the choice together.']],steps:[{x:-1700,z:47,type:'pickup',text:'Meet the Oakridge contact on foot.'},{x:-3600,z:30,type:'drive',text:'Travel to Red Bluff.'},{x:-3600,z:48,type:'pickup',text:'Collect the sealed case.'}],end:[['Mara','You have the case. The decision is yours.'],['Nina','Whatever happens, we have each other.']],choice:true},
 {title:'The Long Road',district:'Silverlake',x:-5500,z:30,pay:3900,brief:[['Kai','We made our decision. Now let us follow through.'],['Nina','Meet me at the next stop. Keep the city behind us.']],steps:[{x:-5500,z:48,type:'pickup',text:'Meet the Silverlake contact.'},{x:-7700,z:30,type:'drive',text:'Drive the evidence to Westhaven.'}],end:[['Mara','The case has reached its destination.'],['Kai','A new life starts today.']]},
 {title:'Our Own Way',district:'Pine Ridge',x:-3600,z:2300,pay:5500,brief:[['Nina','One last meeting. Then we can decide where we go next.'],['Kai','Together or solo, the choice belongs to us.']],steps:[{x:-3600,z:2300,type:'pickup',text:'Meet the ranger on foot.'},{x:-5500,z:-2300,type:'drive',text:'Cross the county to Sunset Valley.'},{x:-5500,z:-2280,type:'pickup',text:'Talk to Nina at the roadside rest stop.'}],end:[['Nina','We earned this. Whatever comes next is ours.'],['Kai','Here is to the next chapter.']]});
 for(let a of sideActivities)for(let t of a.points)if(t.foot&&blocked(t.x,t.z,.6)){let q=closestOpen(t.x,t.z);if(q)Object.assign(t,q);}
 for(let j of story)for(let t of j.steps)if(t.type==='pickup'&&blocked(t.x,t.z,.6)){let q=closestOpen(t.x,t.z);if(q)Object.assign(t,q)}
 applyBranch();applyOutfits();
}
function applyBranch(){if(story.length<8)return;let j=story[6],final=story[7];if(gen.choice==='public'){j.title='The Public Record';j.pay=3500;j.steps[1]={x:-5500,z:-2300,type:'drive',text:'Bring the evidence to the Sunset Valley journalist.'};j.end=[['Mara','The evidence is public. The people know the truth.'],['Nina','We chose accountability.']];final.pay=6000}
 else {j.title='The Long Road';j.pay=3900;j.steps[1]={x:-7700,z:30,type:'drive',text:'Deliver the evidence to the private Westhaven contact.'};j.end=[['Mara','The case has reached its destination.'],['Kai','A new life starts today.']];final.pay=5500}}
function applyOutfits(){for(let i=0;i<2;i++){let o=generationOutfits.find(o=>o.id===gen.outfits[i])||generationOutfits[0];[chars[i].shirt,chars[i].pants]=o.colors[i];chars[i].outfit=o.id}}
function choosePath(choice){if(gen.choice||missionIndex!==6)return false;gen.choice=choice;gen.trust=clamp(gen.trust+(choice==='public'?15:8),0,100);reputation+=choice==='public'?100:55;applyBranch();closePanel();save(true);notify(choice==='public'?'Public record route selected':'Private handoff route selected');return true}
function genSave(){return {...gen,properties:{...gen.properties},outfits:[...gen.outfits],ownedOutfits:[...gen.ownedOutfits]}}
function genLoad(s){interior=null;encounter=null;nextEncounter=elapsed+40;nextRegionalPay=elapsed+80;gen={version:7,trust:50,choice:null,outfits:['classic','classic'],ownedOutfits:['classic'],properties:{},events:0,wheel:'silver',paint:null,travel:0,...(s.generation||{})};applyBranch();applyOutfits();if(personalRide){personalRide.wheel=gen.wheel;if(gen.paint)personalRide.col=gen.paint}}
function savePosition(q){let prev=interior?.outside.find(v=>v.person===q);return {x:prev?.x??q.x,z:prev?.z??q.z,a:prev?.a??q.a,health:q.health}}
function enterInterior(place){
 if(place.brand){
  const q=tide17.parcels[place.lot];
  if(!q||p.car||doorway18(p,4.5)!==q)return notify('Walk up to the front door');
  doorAction18(q,true);return
 }
 if(p.car||heat>0||report||scene||interior)return notify(p.car?'Exit the vehicle before entering':'Enter when it is safe');
 if(place.kind==='home'&&!(place.regional?gen.properties[place.id]:ownedProperty.safe))return notify('Purchase this property first');
 let r=rooms[place.kind];if(!r)return;
 let group=escort&&!chars[1-active].car&&dist(p,chars[1-active])<15?[p,chars[1-active]]:[p];interior={place,room:r,outside:group.map(person=>({person,x:person.x,z:person.z,a:person.a}))};
 group.forEach((q,i)=>{q.x=r.x+i*1.15;q.z=r.z-7.2+i*.25;q.a=0;q.route=null});camYaw=0;camPos=[p.x,3.5,p.z-2];gpsWaypoint=null;routeCache=null;closePanel();notify('Inside '+place.name+' · Use the counter or the exit');
}
function exitInterior(){if(!interior)return;let room=interior;interior=null;for(let v of room.outside){let q=closestOpen(v.x,v.z)||v;Object.assign(v.person,{x:q.x,z:q.z,a:v.a,route:null})}camYaw=p.a;camPos=[p.x,4,p.z-5];selectedService=room.place;closePanel();routeCache=null;notify('Back in '+district())}
function roomHint(){if(!interior)return null;return p.z<interior.room.z-5.5?'EXIT':p.z>interior.room.z+1.5?'COUNTER':'EXPLORE'}
function roomInteract(){if(!interior)return false;if(roomHint()==='EXIT'){exitInterior();return true}if(roomHint()==='COUNTER'){selectedService=interior.place;openPanel('interiorService');return true}notify('Walk to the back counter or entrance');return true}
function regionDistrict(){for(let b of COAST.boroughs)if(Math.abs(p.x-b.x)<b.width+40&&Math.abs(p.z-b.z)<b.depth+45)return b.name.toUpperCase();if(p.x>=-475&&Math.abs(p.z)<450)return null;let town=regionTowns.find(t=>dist(t,p)<450);return town?town.name.toUpperCase():p.z>1300?'PINE COUNTRY':p.z<-1300?'SUNSET RANGE':'COUNTY HIGHWAY'}
function genTick(dt){
 if(interior)return;
 if(elapsed>=nextRegionalPay){nextRegionalPay=elapsed+80;for(let id of Object.keys(gen.properties)){if(id==='freight-business'){businessIncome+=210;notify('Freight business earned $210')}}}
 if(encounter&&elapsed>encounter.expires){encounter=null;nextEncounter=elapsed+30;}
 if(!encounter&&elapsed>=nextEncounter&&!heat&&!report&&!sideJob&&!missionStage){
  const list=[...roadNodes.values()].filter(q=>dist(q,p)>30&&dist(q,p)<380);if(list.length){const n=pick(list),spot=closestOpen(n.x+10,n.z+10);if(spot){let kinds=[['Stalled delivery rider','Help restart a scooter.',160],['Flooded storefront','Carry stock upstairs.',210],['Flat tire','Help a commuter fit a spare.',150],['Lost parcel','Return a misplaced parcel to its owner.',100],['Stranded traveler','Help a traveler contact roadside assistance.',180],['Neighborhood cleanup','Clear a bag of litter from the sidewalk.',130],['Local directions','Help a visitor find their way.',90]],k=pick(kinds);encounter={...spot,name:k[0],description:k[1],reward:k[2],expires:elapsed+300};notify('Nearby street encounter · '+k[0]);}}
  nextEncounter=elapsed+65;
 }
 if(escort&&dist(chars[0],chars[1])<8&&elapsed%60<dt)gen.trust=Math.min(100,gen.trust+1);
}
function collectEncounter(){if(!encounter||dist(encounter,p)>7||p.car||heat)return false;wallet+=encounter.reward;reputation+=15;gen.events++;gen.trust=Math.min(100,gen.trust+2);notify(encounter.name+' · +$'+encounter.reward);encounter=null;nextEncounter=elapsed+50;save(true);return true}
function genTravel(t){if(interior||heat||report||missionStage||sideJob||p.car)return notify('Travel is available on foot in free roam, outside active jobs');let spot=closestOpen(t.x+10,t.z+10);if(!spot)return notify('Destination unavailable');spend(80,()=>{p.x=spot.x;p.z=spot.z;p.route=null;if(escort&&!chars[1-active].car){let b=chars[1-active];b.x=p.x+1.1;b.z=p.z+1.2;b.route=null;}gen.travel++;camPos=[p.x,4,p.z-6];gpsWaypoint=null;routeCache=null;closePanel();notify('Arrived in '+t.name)})}
function genPanel(mode,out){
 const put=(h,body)=>{out.innerHTML='<h2>'+h+'</h2>'+body},btn=panelButton,on=(id,fn)=>{$(id).onclick=fn},back=()=>openPanel('phone');
 if(mode==='branch'){put('Your decision','<p>Kai and Nina have the evidence. Choose how the next chapter unfolds. This choice is permanent for this save.</p>'+btn('publicRoute','Make the evidence public','Increase trust and reputation · Different route and ending payout')+btn('privateRoute','Deliver it privately','Higher immediate payout · A private contact in Westhaven'));on('publicRoute',()=>choosePath('public'));on('privateRoute',()=>choosePath('private'));return true}
 if(mode==='region'){put('Regional transport','<p>Tidewater County · 23.6 mi² of regional land. Coach tickets cost $80 during free roam. Vehicles stay behind.</p>'+[...regionTowns,{name:'Central City',x:0,z:30}].map((t,i)=>btn('coach'+i,t.name,'Coach transfer · $80')).join('')+btn('regionBack','Back to phone'));[...regionTowns,{name:'Central City',x:0,z:30}].forEach((t,i)=>on('coach'+i,()=>genTravel(t)));on('regionBack',back);return true}
 if(mode==='relationship'){put('Kai & Nina','<p>Trust '+gen.trust+'/100 · '+(escort?'Traveling together':'Exploring solo')+'</p><div class="fuelbar"><i style="width:'+gen.trust+'%"></i></div><p>Street encounters completed: '+gen.events+' · Story decision: '+(gen.choice||'Not made')+'</p>'+btn('relationshipBack','Back to phone'));on('relationshipBack',back);return true}
 if(mode==='wardrobe'){put(p.name+' · Wardrobe','<p>Cash $'+wallet+' · Outfits are shared purchases. Change either character separately.</p>'+generationOutfits.map(o=>btn('outfit-'+o.id,o.name+(gen.outfits[active]===o.id?' · Wearing':''),gen.ownedOutfits.includes(o.id)?'Owned':'$'+o.cost)).join('')+btn('wardrobeBack','Back'));for(let o of generationOutfits)on('outfit-'+o.id,()=>{let apply=()=>{if(!gen.ownedOutfits.includes(o.id))gen.ownedOutfits.push(o.id);gen.outfits[active]=o.id;applyOutfits();save(true);openPanel('wardrobe')};if(gen.ownedOutfits.includes(o.id))apply();else spend(o.cost,apply)});on('wardrobeBack',()=>openPanel(interior?'interiorService':'phone'));return true}
 if(mode==='customize'){let q=personalRide||p.car;put('Vehicle customization',q?'<p>Paint and wheels · '+(q.personal?'Personal vehicle':'Current vehicle')+'</p>'+['#c64d48','#244d74','#d0c6a7','#202a31','#65927f','#eeeae0'].map((c,i)=>btn('color'+i,'<span class="paint-swatch" style="background:'+c+'"></span>'+['Crimson','Deep ocean','Sandstone','Graphite','Sage','Pearl'][i],'$75')).join('')+btn('wheelSilver','Silver alloy wheels','$120')+btn('wheelDark','Graphite sports wheels','$180')+btn('customBack','Back'):('<p>Purchase or enter a vehicle first.</p>'+btn('customBack','Back')));if(q){['#c64d48','#244d74','#d0c6a7','#202a31','#65927f','#eeeae0'].forEach((c,i)=>on('color'+i,()=>spend(75,()=>{q.col=c;if(q.personal)gen.paint=c;notify('Paint applied');openPanel('customize')})));for(let [id,w,cost] of [['wheelSilver','silver',120],['wheelDark','dark',180]])on(id,()=>spend(cost,()=>{q.wheel=w;if(q.personal)gen.wheel=w;openPanel('customize')}))}on('customBack',()=>openPanel(interior?'interiorService':'phone'));return true}
 if(mode==='service'&&selectedService&&(selectedService.kind==='wardrobe'||selectedService.kind==='market'||selectedService.regional)){
   let q=selectedService,own=!!gen.properties[q.id],property=q.kind==='home'||q.kind==='business';put(q.name,'<p>'+q.description+' · $'+wallet+'</p>'+(property&&!own?btn('buyRegional','Purchase property · $'+q.cost):btn('enterRegional','Enter building','Explore the interior'))+btn('closeRegional','Leave'));
   if(property&&!own)on('buyRegional',()=>spend(q.cost,()=>{gen.properties[q.id]=true;reputation+=30;notify('Property purchased');openPanel('service')}));else on('enterRegional',()=>enterInterior(q));on('closeRegional',closePanel);return true}
 if(mode==='interiorService'&&(interior||counter18(indoor18()))){
  const q=interior?.place||indoor18().shop,kind=q.kind;put(q.name,'<p>Inside · Cash $'+wallet+'</p>'+(kind==='wardrobe'?btn('indoorWardrobe','Browse outfits'):kind==='garage'?btn('indoorCustom','Customize personal vehicle')+btn('indoorRepair','Repair owned vehicle · $100'):kind==='home'?btn('indoorRest','Rest and save · +6 hours'):kind==='business'?btn('indoorCollect','Collect income · $'+businessIncome):btn('indoorMeal',(q.meal||'Meal & drink')+' · $'+(q.cost17||25),'Restore health and stamina')+btn('indoorSnack','Water and snack · $12'))+btn('indoorLeave','Return to room'));
  if(kind==='wardrobe')on('indoorWardrobe',()=>openPanel('wardrobe'));else if(kind==='garage'){on('indoorCustom',()=>openPanel('customize'));on('indoorRepair',()=>{if(!personalRide||dist(personalRide,q)>32)return notify('Park your personal car nearby');spend(100,()=>{personalRide.damage=0;personalRide.fuel=100;notify('Vehicle repaired');openPanel('interiorService')})})}else if(kind==='home')on('indoorRest',()=>{p.health=100;stamina=100;day=(day+6)%24;save(true);notify('Rested and saved');closePanel()});else if(kind==='business')on('indoorCollect',()=>{wallet+=businessIncome;businessIncome=0;save(true);notify('Earnings collected');openPanel('interiorService')});else{on('indoorMeal',()=>spend(q.cost17||25,()=>{p.health=Math.min(100,p.health+40);stamina=100;openPanel('interiorService')}));on('indoorSnack',()=>spend(12,()=>{stamina=100;openPanel('interiorService')}))}
  if(q.brand&&!interior)store19(q,out);on('indoorLeave',closePanel);return true}
 return false;
}
function addInteriorButton(out,q){if(!q||!rooms[q.kind]||interior)return;out.insertAdjacentHTML('beforeend',panelButton('enterInterior','Enter building',p.car?'Exit vehicle first':'Walk inside the location'));$('enterInterior').onclick=()=>enterInterior(q)}
function addGenPhone(out){out.insertAdjacentHTML('beforeend',panelButton('regionPhone','County transport','Travel to six regional towns')+panelButton('relationshipPhone','Relationship','Trust, encounters and story decisions')+panelButton('wardrobePhone','Wardrobe','Owned outfits')+panelButton('customPhone','Vehicle customization','Customize current or personal vehicle'));for(let [id,mode] of [['regionPhone','region'],['relationshipPhone','relationship'],['wardrobePhone','wardrobe'],['customPhone','customize']])$(id).onclick=()=>openPanel(mode)}
// Collision broad phase tracks entity movement and spawning in each simulation step.
let bodyCells=null,bodyMembership=null;const BODY_SIZE=12,freeCells17=[],grid17=new Map(),membership17=new Map();
function bodyKey(x,z){return Math.floor(x/BODY_SIZE)*8192+Math.floor(z/BODY_SIZE)}
function indexBody(q){if(!bodyCells)return;let old=bodyMembership.get(q),k=bodyKey(q.x,q.z);if(old===k)return;if(old!==undefined)bodyCells.get(old)?.delete(q);if(!bodyCells.has(k))bodyCells.set(k,freeCells17.pop()||new Set());bodyCells.get(k).add(q);bodyMembership.set(q,k)}
function beginBodies(){
 if(bodyCells)endBodies();
 bodyCells=grid17;bodyMembership=membership17;
 for(const group of [cars,cops,people,chars])for(const q of group)indexBody(q)
}
function nearbyBodies(q,x=q.x,z=q.z,r=7){if(!bodyCells)return [...cars,...cops,...people,...chars].filter(o=>o!==q&&!o.car);let out=[],x1=Math.floor((x+r)/BODY_SIZE),z0=Math.floor((z-r)/BODY_SIZE),z1=Math.floor((z+r)/BODY_SIZE);for(let ix=Math.floor((x-r)/BODY_SIZE);ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){let cell=bodyCells.get(ix*8192+iz);if(cell)for(let o of cell)if(o!==q&&!o.car&&Math.abs(o.x-x)<=r&&Math.abs(o.z-z)<=r)out.push(o)}return out}
function endBodies(){
 for(const cell of grid17.values()){cell.clear();if(freeCells17.length<512)freeCells17.push(cell)}
 grid17.clear();membership17.clear();bodyCells=null;bodyMembership=null
}
function soundVehicle(){if(mix14?.motor&&mix14.ctx.state==='running'){engineAudio?.pause();return}if(typeof Audio==='undefined')return;if(!ambienceOn||!playing||paused||scene||!p.car){engineAudio?.pause();return}
 if(!engineAudio){engineAudio=new Audio('engine-loop.m4a');engineAudio.loop=true;engineAudio.volume=.13;engineAudio.preservesPitch=false}
 engineAudio.playbackRate=clamp(.72+Math.abs(p.car.speed)/28,.68,1.7);engineAudio.volume=.11+Math.abs(p.car.speed)/500;if(engineAudio.paused&&!engineAudio.pending){engineAudio.pending=true;engineAudio.play().catch(()=>{}).finally(()=>engineAudio.pending=false);}
}
function playSceneVoice(){sceneVoice?.pause();if(typeof Audio==='undefined'||!ambienceOn||scene?.title!=='Crosswind'||scene.beat!==0)return;sceneVoice=new Audio('crosswind-radio.m4a');sceneVoice.volume=.85;sceneVoice.play().catch(()=>{})}
// Older saves store occupants at the car's center but restore them on foot.
function separateOnLoad11(){
 if(personalRide&&worldSolid(personalRide,personalRide.x,personalRide.z)){
  const car=personalRide,n=nearestJunction(car);
  const locations=car.kind==='boat'?[berth9()]:[n,nearestJunction(p),{x:0,z:0}];
  parking:for(const loc of locations)if(loc)for(let r=0;r<26;r+=3)for(let k=0;k<12;k++){
   const x=loc.x+r*Math.cos(k*PI/6),z=loc.z+r*Math.sin(k*PI/6);
   if(!worldSolid(car,x,z)&&!solidBodies(car).some(o=>contactDepth(car,o,x,z)>.001)){
    car.x=x;car.z=z;break parking
   }
  }
 }
 for(const hero of chars){
  // A Web 16 coordinate can now be a canal or the middle of a house.
  if(worldSolid(hero,hero.x,hero.z)){
   const n=nearestJunction(hero);
   const safe=closestOpen(hero.x,hero.z)||(n&&closestOpen(n.x,n.z))||{x:0,z:22};
   hero.x=safe.x;hero.z=safe.z;hero.route=null
  }
  const other=solidBodies(hero),hit=other.find(o=>o.kind&&contactDepth(hero,o)>.001);
  if(hit&&leaveCar(hero,hit))continue;
  if(!hit&&!other.some(o=>contactDepth(hero,o)>.001))continue;
  search:for(let r=1;r<12;r++)for(let k=0;k<16;k++){
   let x=hero.x+Math.sin(k*PI/8)*r,z=hero.z+Math.cos(k*PI/8)*r;
   if(!worldSolid(hero,x,z)&&!other.some(o=>contactDepth(hero,o,x,z)>.001)){
    hero.x=x;hero.z=z;break search
   }
  }
 }
}
