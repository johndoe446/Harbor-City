'use strict';
const haunts9=[
 ['Harbor Motors',0,80,'dealer','Browse 150 cars, two bikes and two boats.'],
 ['Mercy Hospital',-80,80,'hospital','Emergency care and recovery.'],
 ['Blue Hour',160,-80,'club','Dance floor and late-night shifts.'],
 ['Cypress Auto Exchange',-320,30,'dealer','Test drives and garage delivery.'],
 ['Pier Pantry',240,-160,'market','Late-night groceries.'],
 ['Riva Trattoria',-160,160,'food','Italian kitchen and dining room.'],
 ['The Narrows',-3600,52,'club','Work a guest shift or relax with Nina and Kai.'],
 ['Westhaven Clinic',-7700,55,'hospital','Medical care.']
];
let crew9={},mod9={},ticket9=null,air9=null,barrier9=null,grace9=0,cover9=false,cool9=0;
const script9=[
 ['Dead Air',0,1,2,'fetch','Someone bought the radio station just to shut it down.','The last broadcast is still on that reel.'],
 ['Rewind',2,3,4,'race','Play it slower. That whistle is the night ferry.','We caught the final crossing. Check the manifest.'],
 ['Double Parked',4,2,5,'recover','Two identical plates. One car has been missing since June.','That car belongs to the station engineer.'],
 ['Static',5,6,7,'fetch','Her brother hid a spare transmitter above the lake.','It is picking up the harbor security channel.'],
 ['The Velvet Room',7,8,1,'heist','The club owner keeps the original sale deed in the booth.','That signature was copied. We have a fraud case.'],
 ['On the Clock',1,4,9,'race','The courthouse closes early today. Put this in their hands.','They stamped our appeal with a minute to spare.'],
 ['The Witness',9,6,10,'escort','An engineer wants to talk. She trusts the two of us together.','She saw them change the inspection records.'],
 ['Chrome Ghost',10,11,7,'recover','A courier left a car up north with the dash camera running.','A face, a date, a company truck. That helps.'],
 ['Night Freight',7,12,3,'tail','Those trucks are bringing equipment back through the city.','The equipment is going to a private airstrip.'],
 ['Black Box',3,13,14,'heist','A flight recorder might tell us who owns the shell company.','The pilot was moving people out before the storm.'],
 ['Storm Warning',14,12,6,'storm','Forget the paperwork. The clinic needs its backup batteries.','The power held. Everybody made it through.'],
 ['Second Shift',6,7,15,'fetch','I promised the night crew we would bring their pay envelopes.','Every single person got paid.'],
 ['Northbound',15,11,10,'race','A survey crew starts at sunrise. Get there before the gate closes.','Those markers run right through occupied homes.'],
 ['Borrowed Time',10,5,2,'recover','Mara lost her wheels at the service yard. She needs them back tonight.','She left something in the glove box for us.'],
 ['Paper Crown',2,9,4,'heist','The assessor keeps two ledgers. We need the one nobody can request.','The second book lists a buyer for every house.'],
 ['Family Business',4,0,8,'escort','My father signed one of those contracts. Come with me.','He thought he was signing up for flood insurance.'],
 ['Open Line',8,3,5,'fetch','Collect the recorded interviews. No names on air without permission.','Fourteen neighbors agreed to speak.'],
 ['Red Signal',5,7,11,'tail','Our signal just went live and somebody wants it off the air.','We lost them. The broadcast stayed up.'],
 ['Last Ferry',11,12,4,'race','The island evacuation crew needs a driver. No stops.','That was the final passenger list.'],
 ['High Water',4,15,13,'heist','The relief fund receipts are in the auction office.','They spent the relief money buying up the valley.'],
 ['Scrap Value',13,14,12,'recover','A tow driver rescued our first broadcast van from the crusher.','It still has the station call letters under the paint.'],
 ['The Long Way',12,6,7,'storm','Power is out on the coast. Bring the portable mast inland.','Signal strength is back in the green.'],
 ['Two Voices',7,1,0,'escort','No more talking through Mara. We tell this part ourselves.','We finally agree about what comes next.'],
 ['Closing Bell',0,8,9,'heist','The closing papers are heading to the auction. This is our last opening.','The judge froze the sale. The houses are safe.'],
 ['After the Tone',9,3,5,'final','The transmitter is ready. Who gets the very first show?','This is Harbor County Radio. We are back on the air.']
];
function extend9(){
 for(let [i,[name,x,z,kind,description]] of haunts9.entries()){
  let q=closestOpen(x,z,1);places.push({id:'live'+i,name,...q,kind,description,icon:'•'})
 }
 let points=[[0,80],[160,-80],[240,-160],[160,338],[450,-160],[-420,30],[-7700,30],[-5500,30],[-80,80],[-160,160],[-1700,30],[-3600,2300],[-3600,30],[-4760,-3679],[-5500,-2300],[-2970,-2580]];
 let names=['Harbor Motors','Blue Hour','Pier Pantry','Freight Harbor','Ocean Drive','Cypress Garage','Westhaven','Silverlake','Mercy Hospital','West End','Oakridge','Pine Ridge','Red Bluff','County Airfield','Sunset Valley','South Keys'];
 const at=i=>closestOpen(...points[i],1.8)||nearestJunction({x:points[i][0],z:points[i][1]});
 for(let [i,[title,a,b,c,style,line,last]] of script9.entries()){
  let j={title,...at(a),district:names[a],style,pay:1800+i*230,brief:[[i%2?'Kai':'Nina',line],['Mara','Start at '+names[b]+'. I will meet you in '+names[c]+'.']],end:[[i%2?'Nina':'Kai',last]],steps:[]};
  const t=(n,type,text,opts={})=>({...at(n),type,text,...opts});
  let limit=Math.ceil((dist(at(a),at(b))+dist(at(b),at(c)))/16+120);
  j.steps=[t(b,'pickup','Go on foot to the handoff at '+names[b]+'.',{dialogue:[['Kai','Got it. Next stop, '+names[c]+'.']]}),t(c,'drive','Drive to '+names[c]+'.')];
  if(style==='race')j.steps=[t(b,'drive','Beat the clock to '+names[b]+'.',{timer:limit}),t(c,'drive','Finish at '+names[c]+'.',{timer:Math.ceil(dist(at(b),at(c))/17)+80})];
  if(style==='recover')j.steps=[t(b,'recover','Find and enter the marked vehicle in '+names[b]+'.'),t(c,'drive','Return that vehicle to '+names[c]+'.',{requireMissionCar:true})];
  if(style==='tail')j.steps=[t(b,'drive','Follow the convoy route to '+names[b]+'.'),t(c,'escape','Lose the patrols and reach '+names[c]+'.',{heat:2})];
  if(style==='escort')j.steps[0]=t(b,'duo','Bring both characters to '+names[b]+'. Use Together.');
  if(style==='storm')j.steps[1].timer=limit;
  if(style==='final')j.steps.push(t(0,'pickup','Walk to Harbor Motors for the live broadcast.'));
  if(style==='heist'){
   j.base=j.pay;j.options=[
    [t((b+3)%16,'pickup','Pick up staff passes on foot at '+names[(b+3)%16]+'.'),t(b,'pickup','Walk in with the passes at '+names[b]+'.'),t(c,'drive','Deliver the evidence to '+names[c]+'.')],
    [t(b,'drive','Race to the handoff at '+names[b]+'.',{timer:limit}),t(c,'escape','Shake the pursuit and meet Mara in '+names[c]+'.',{heat:3})]
   ];j.steps=j.options[0]
  }
  story.push(j)
 }
}
function plan9(j,n){
 crew9[j.title]=n;j.steps=j.options[n];j.pay=j.base+(n?1900:450);
}
function launch9(j){
 if(j.options&&crew9[j.title]===undefined){openPanel('heist9');return}
 if(j.style==='storm')weather='STORM';
 if(j.style==='final'){j.end=[['Nina',gen.trust>=65?'Both our names are on the license. We run this together.':'I will take the morning show. Kai is heading west.'],['Kai',script9[24][6]]];j.pay=gen.trust>=65?11000:8000}
 beginScene(j.title,j.brief,j,()=>{missionStage=1;startObjective();notify('Mission started · '+j.title)})
}
function heist9(n){
 let j=job();if(!j.options)return;plan9(j,n);gen.trust=clamp(gen.trust+(n?-6:9),0,100);closePanel();save(true);launch9(j)
}
function stop9(dt){
 if(ticket9){
  if(heat||!p.car||elapsed>ticket9.until){ticket9=null;if(!heat)kickPolice(1)}
  else if(Math.abs(p.car.speed)<.9){openPanel('ticket9');return}
 }else if(!heat&&!report&&elapsed>grace9&&p.car&&p.car.kind!=='boat'&&Math.abs(p.car.speed)>21&&cops.some(q=>q.state==='PATROL'&&hasSight(q,p,48))){
  ticket9={until:elapsed+10,fine:Math.round(Math.abs(p.car.speed)*4)};notify('Traffic stop · Pull over within 10 seconds')
 }
 if(heat>=3){
  if(!air9)air9={x:p.x-66,z:p.z-75};
  let goal=lastKnown||p,a=angle(air9,goal),v=Math.min(22*dt,dist(air9,goal));
  air9.x+=Math.sin(a)*v;air9.z+=Math.cos(a)*v;
  if(dist(air9,p)<33&&!interior&&elapsed%14<7){lastKnown={x:p.x,z:p.z};lastSight=elapsed;policeMode='PURSUIT'}
 }else air9=null;
 if(barrier9&&(heat<4||dist(p,barrier9)>165||barrier9.damage>=90||elapsed>barrier9.until)){
  cars=cars.filter(c=>c!==barrier9);barrier9=null;cool9=elapsed+9
 }
 if(!barrier9&&heat>=4&&elapsed>cool9){
  const at=nearestJunction({x:p.x+Math.sin(p.a)*74,z:p.z+Math.cos(p.a)*74});
  if(dist(p,at)>30&&dist(p,at)<135&&!blocked(at.x,at.z,1.7)&&!cars.some(v=>dist(v,at)<6)){
   barrier9=spawnCar(at.x,at.z,p.a+PI/2,'#30475b','truck');barrier9.blockade=true;barrier9.until=elapsed+24
  }
 }
}
function drawPolice9(){
 if(air9&&heat>=3){
  const {x,z}=air9,y=18+Math.sin(elapsed);
  orb(x,y,z,1.16,1.22,2.7,'#263643');orb(x,y+.12,z+1.45,.96,.93,1.41,'#527389');
  tube([x,y,z-1],[x,y+.52,z-6],.75,.18,'#263643');box(x,y,z-6,.19,1.64,.6,'#dfe8ec');box(x,y+1,z,.16,.64,.16,'#233340');
  for(let s of [-1,1]){box(x+.91*s,y-1.4,z,.12,.13,3.6,'#141e27');box(x,y+1.61,z,.18,.052,10,'#18262f',elapsed*22+s*PI/4)}
  if(elapsed%14<7)for(let i=0;i<12;i++){let f=i/12;box(x+Math.sin(elapsed)*6*f,y*(1-f),z,.11+f*.7,.23,.11+f*.7,'#fff8bc')}
 }
 if(barrier9){let q=barrier9;box(q.x,2,q.z,1.5,.23,.24,Math.floor(elapsed*6)%2?'#fe3039':'#356eff',q.a)}
}
function payTicket9(flee){
 if(!ticket9)return;
 if(!flee){wallet=Math.max(0,wallet-ticket9.fine);grace9=elapsed+45;
 if(p.car&&!p.car.personal&&!p.car.demo&&!p.car.mission&&p.car.taken){kickPolice(2);notify('Vehicle search · stolen car identified')}else notify('Registration checked · ticket paid')}
 else kickPolice(1);
 ticket9=null;closePanel();save(true)
}

const fallen9=new Map();
const step27=1/90;
function fall9(q,a,speed=10){
 const joints=[],links=[],s=Math.sin(q.a||0),c=Math.cos(q.a||0),floor=sole26(q),h=q.height||1;
 function joint(u,y,v,r,w){
  const x=(c*u+s*v)*h,z=(c*v-s*u)*h,k=clamp(speed*.13,.6,3.7)*step27;
  const impulse=k*(.35+.8*y+u*.9);
  joints.push({x,y:floor+y*h,z,r:r*h,w,px:x-Math.sin(a)*impulse,py:floor+y*h-k*.47,pz:z-Math.cos(a)*impulse})
 }
 function bone(i,k,min=1,max=1){
  const u=joints[i],v=joints[k],d=Math.hypot(u.x-v.x,u.y-v.y,u.z-v.z);links.push([i,k,max*d,min*d])
 }
 joint(0,1.52,0,.136,.6);joint(0,1.24,0,.167,.22);joint(0,.82,0,.15,.19);
 bone(0,1);bone(1,2);bone(0,2,.88);
 for(const side of [-1,1]){
  let i=joints.length;
  joint(side*.20,1.25,0,.094,.5);joint(side*.273,1,-.06,.071,.85);joint(side*.31,.78,.07,.058,1);
  joint(side*.097,.82,0,.099,.4);joint(side*.112,.47,.08,.09,.62);joint(side*.112,.11,0,.082,.88);joint(side*.112,.075,.157,.066,1);
  bone(1,i);bone(2,i);bone(0,i,.8,1.16);bone(i,i+1);bone(i+1,i+2);bone(i,i+2,.3,1.03);
  bone(2,i+3);bone(1,i+3);bone(i,i+3);bone(i+3,i+4);bone(i+4,i+5);bone(i+5,i+6);
  bone(i+3,i+5,.36,1.022);bone(i+4,i+6,.78,1.19);bone(i+4,1,.56,1.07)
 }
 bone(3,10);bone(6,13);bone(3,13);bone(10,6);bone(7,14,.77,3.2);
 if(fallen9.size>=24&&!fallen9.has(q))fallen9.delete(fallen9.keys().next().value);
 fallen9.set(q,{joints,links,floor,carry:0,rest:joints.map(j=>[j.x,j.y,j.z])})
}
function tickFalls9(dt){
 for(const [q,rig] of fallen9){
  if(!(q.stumble>0)||dist(q,p)>100){fallen9.delete(q);continue}
  const {joints,links,floor}=rig;
  rig.carry+=Math.min(.1,dt);
  while(rig.carry>=step27){
   rig.carry-=step27;
   for(const j of joints){
    const x=j.x,y=j.y,z=j.z,drag=y<=floor+j.r+.001?.79:.993;
    j.x+=(x-j.px)*drag;j.z+=(z-j.pz)*drag;j.y+=(y-j.py)*.993-9.81*step27*step27;
    j.px=x;j.py=y;j.pz=z
   }
   for(let pass=0;pass<9;pass++){
    for(const [i,k,hi,lo] of links){
     const a=joints[i],b=joints[k],x=a.x-b.x,y=a.y-b.y,z=a.z-b.z,d=Math.sqrt(x*x+y*y+z*z);
     if(d<1e-7||d>=lo&&d<=hi)continue;
     const f=(1-clamp(d,lo,hi)/d)/(a.w+b.w),u=f*a.w,v=f*b.w;
     a.x-=x*u;a.y-=y*u;a.z-=z*u;b.x+=x*v;b.y+=y*v;b.z+=z*v
    }
    for(const j of joints)if(j.y<floor+j.r)j.y=floor+j.r
   }
   for(const j of joints)if(j.y<=floor+j.r+.0001&&j.py>j.y)j.py=j.y-(j.py-j.y)*.12
  }
 }
}
function drawFall9(q){
 const {joints,rest}=fallen9.get(q),t=clamp(1-q.stumble/.47,0,1),u=t*t*(3-2*t);
 const v=joints.map((j,i)=>[q.x+lerp(j.x,rest[i][0],u),lerp(j.y,rest[i][1],u),q.z+lerp(j.z,rest[i][2],u)]);
 shadowEllipse(v[2][0],v[2][2],.38,.69,q.a);
 orb(...v[0],.117,.144,.122,q.skin);orb(v[0][0],v[0][1]+.093,v[0][2],.121,.072,.125,q.hair||'#342722');
 tube(v[0],v[1],.07,.08,q.skin);tube(v[1],v[2],.181,.155,q.shirt);
 tube(v[3],v[10],.093,.093,q.shirt);tube(v[6],v[13],.109,.109,q.pants);
 for(const i of [3,10]){
  tube(v[i],v[i+1],.089,.068,q.shirt);tube(v[i+1],v[i+2],.066,.043,q.skin);
  orb(...v[i+2],.05,.063,.05,q.skin);tube(v[i+3],v[i+4],.104,.085,q.pants);
  tube(v[i+4],v[i+5],.087,.062,q.pants);tube(v[i+5],v[i+6],.081,.067,'#283337')
 }
}
let clip9={},loading9=null,gig9=-100;
function magazine9(){return active+'-'+currentEquipment().id}
function capacity9(){return (currentEquipment().id==='sport'?24:10)+(mod9[magazine9()]?.mag?6:0)}
function reload9(){
 let id=magazine9();if(p.car||loading9||currentEquipment().id==='none'||(clip9[id]??capacity9())>=capacity9())return;
 oneShot14(p,'click');loading9={id,end:elapsed+1.4,count:capacity9()}
}
function reloadMotion9(){return loading9?.id===magazine9()?Math.sin(clamp((loading9.end-elapsed)/1.4,0,1)*PI):0}
function fire9(){
 let id=magazine9(),m=mod9[id]||{};
 if(loading9||elapsed-lastShot<(currentEquipment().id==='sport'?.145:.34))return;
 if(clip9[id]===undefined)clip9[id]=capacity9();if(clip9[id]<=0)return reload9();
 clip9[id]--;lastShot=elapsed;oneShot14(p,'shot');shots.push({x:p.x,z:p.z,a:camYaw+(Math.random()-.5)*(m.grip?.013:.049),t:.89});
 camPitch=Math.max(-.16,camPitch-(m.grip?.009:.022));p.a=camYaw;crime(.65);if(!clip9[id])reload9()
}
function canCover9(){return !p.car&&!interior&&!indoor18()&&!doorway18()&&(cars.some(c=>dist(c,p)<3.6)||blocked(p.x,p.z,1.22))}
function afterTick9(dt){
 tickFalls9(dt);stepFX9(dt);stepDamage22(dt);
 if(loading9&&elapsed>=loading9.end){clip9[loading9.id]=loading9.count;loading9=null}
 if((cover9&&!canCover9())||Math.hypot(stick.x,stick.y)>.15||keys.w||keys.s||keys.d||keys.a)cover9=false;
 if(!interior)stop9(dt)
}
function afterHud9(){
 let wep=currentEquipment(),ammo=clip9[magazine9()]??capacity9();
 if(p.car)$('gearBtn').textContent=modelFor(p.car)?.name||'GEAR';
 else if(wep.id!=='none')$('gearBtn').textContent=loading9?'LOADING':wep.short+' · '+ammo;
 if(ticket9)$('policeStatus').textContent='PULL OVER · '+Math.max(0,Math.ceil(ticket9.until-elapsed))+'s';
 else if(air9&&heat>=3)$('policeStatus').textContent='AIR SEARCH · '+policeMode;
 $('cover9').style.display=playing&&!paused&&canCover9()?'block':'none';$('cover9').textContent=cover9?'STAND':'COVER'
}
function afterPanel9(mode,out){
 let q=mode==='interiorService'?interior?.place:selectedService;
 if(mode==='dealer9'||mode==='service'&&q?.kind==='dealer'){showroom9(out);return true}
 if(mode==='heist9'){
  out.innerHTML='<h2>'+job().title+'</h2><p>Choose the crew’s approach. Trust '+gen.trust+'/100</p>'+panelButton('staff9','Inside job','Collect passes · Trust +9 · $450 bonus')+panelButton('sprint9','Getaway driver','Timed dash and three-level pursuit · Trust −6 · $1,900 bonus');
  $('staff9').onclick=()=>heist9(0);$('sprint9').onclick=()=>heist9(1);return true
 }
 if(mode==='ticket9'){
  out.innerHTML='<h2>Traffic stop</h2><p>Speeding fine · $'+ticket9.fine+' · Cash $'+wallet+'</p>'+panelButton('accept9','Pay and submit to inspection','Police will check whether this vehicle was reported stolen.')+panelButton('flee9','Refuse and flee','Starts a pursuit');
  $('accept9').onclick=()=>payTicket9(false);$('flee9').onclick=()=>payTicket9(true);return true
 }
 if(mode==='kit9'){
  let id=magazine9(),mods=mod9[id]??={};
  out.innerHTML='<h2>Equipment</h2><p>'+currentEquipment().name+' · $'+wallet+' · Switch equipment with R or the weapon button.</p>'+panelButton('mag9',mods.mag?'Extended magazine fitted':'Extended magazine · $200','Six additional rounds')+panelButton('grip9',mods.grip?'Grip fitted':'Stabilizing grip · $300','Reduces spread and recoil')+panelButton('reload9','Reload','Automatic at empty · L to reload manually');
  for(let key of ['mag','grip']){$(key+'9').disabled=!!mods[key]||currentEquipment().id==='none';$(key+'9').onclick=()=>{if(spend(key==='mag'?200:300,()=>{mods[key]=true}))openPanel(mode);else closePanel()}}
  $('reload9').onclick=()=>{closePanel();reload9()};return true
 }
 if((mode==='service'||mode==='interiorService')&&['hospital','club'].includes(q?.kind)){
  let med=q.kind==='hospital';
  out.innerHTML='<h2>'+q.name+'</h2><p>'+q.description+'</p>'+panelButton('care9',med?'Treatment · $55':'Dance together · $20',med?'Recover full health and stamina':'Gain trust and pass one hour')+(med?'':panelButton('gig9','Work a guest shift · +$180','Two in-game hours · One shift per 90 seconds'));
  if(!interior)addInteriorButton(out,q);
  $('care9').onclick=()=>{closePanel();if(!med&&(!escort||dist(p,chars[1-active])>14))return notify('Bring your partner to the club');spend(med?55:20,()=>{if(med){p.health=100;stamina=100;notify('Treated and discharged')}else{gen.trust=Math.min(100,gen.trust+4);day=(day+1)%24;notify('A night out · Trust +4')}})};
  if(!med)$('gig9').onclick=()=>{closePanel();if(elapsed-gig9<90)return notify('No shift available yet');gig9=elapsed;wallet+=180;day=(day+2)%24;notify('Guest shift · +$180');save(true)};
  return true
 }
 return false
}
function state9(s){
 crew9=s.crew9||{};mod9=s.mod9||{};clip9=s.clip9||{};loading9=null;blur9=s.blur9??true;
 for(let j of story)if(j.options){if(crew9[j.title]!=null)plan9(j,crew9[j.title]);else{j.steps=j.options[0];j.pay=j.base}}
 loadGarage(s);ticket9=null;cover9=false;air9=null;
 if(barrier9||demo9)cars=cars.filter(q=>q!==barrier9&&q!==demo9);barrier9=null;demo9=null
}
function dock9(q){
 let spot=closestOpen(q.x,q.z,.75);
 if(!spot){if(Math.abs(q.speed)>1)return notify('Stop before returning to the marina');spot={x:311,z:0};q.x=324;q.z=0}
 for(let person of chars)if(person.car===q){person.car=null;person.x=spot.x;person.z=spot.z+(person===p?0:1.5)}
 q.speed=0;q.owner=null;camPos=[p.x,3,p.z-6];notify('Back on shore')
}
function tide9(x,z){
 return x>REGION.x0+4&&x<REGION.x1-4&&Math.abs(z)<REGION.z1-4&&!onLand(x,z)&&!landRects.some(r=>r[0]>900&&Math.abs(r[0]-x)<32&&Math.abs(r[1]-z)<32)
}
