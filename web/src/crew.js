'use strict';
// Co-op is enabled only by the bundled dedicated server. Solo saves and
// online identities use separate namespaces. No client sends world positions.
let online19=null;
async function post19(body){
 const r=await fetch('/crew',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({v:19,...body}),cache:'no-store',signal:AbortSignal.timeout(4500)});
 if(!r.ok)throw Error(String(r.status));
 return r.json()
}
function crewSetup19(){
 const server=document.body.dataset.server;
 const chooseStory=open=>{
  $('campaign24').hidden=!open;$('story24').hidden=open;
  $('join19').style.display=server&&!open?'block':'none'
 };
 $('story24').onclick=()=>chooseStory(true);
 $('back24').onclick=()=>chooseStory(false);
 if(!server){chooseStory(true);$('back24').style.display='none';return}
 $('join19').style.display='block';
 $('join19').onclick=()=>{
  const panel=$('lobby19');
  panel.showModal();$('status19').textContent='';
  if(server==='preview')$('invite19').closest('label').hidden=true;
  const start=async resume=>{
   if(online19)return;
   const name=$('alias19').value.trim(),code=$('invite19').value,look=+$('jacket19').value+4*+$('tone19').value;
   if(!/^[- A-Za-z0-9_]{2,16}$/.test(name))return $('status19').textContent='Use 2–16 letters, digits, spaces, _ or -.';
   let key='hc19.'+name,token='';
   if(resume)try{token=localStorage.getItem(key)||''}catch{}
   if(resume&&!token)return $('status19').textContent='No profile by that name on this device.';
   if(!resume)try{if(localStorage.getItem(key))return $('status19').textContent='Use Resume or pick another name.'}catch{}
   $('create19').disabled=$('rejoin19').disabled=true;
   $('status19').textContent='Connecting…';
   try{
    const s=await post19({join:true,token,name,look,code,style:$('hair24').selectedIndex+4*$('shape24').selectedIndex+16*$('fit24').selectedIndex});
    let stored=true;try{localStorage.setItem(key,s.token)}catch{stored=false}
    panel.close();startCrew19(s);
    if(!stored)notify('Storage blocked · This profile cannot be resumed')
   }catch(e){
    $('status19').textContent=({'401':'Profile missing on this server. Try another name.','403':'Check your invite.','409':'This session is full.','426':'Refresh to update the game.'})[e.message]||'Unable to connect. Check your server and retry.'
   }finally{$('create19').disabled=$('rejoin19').disabled=false}
  };
  $('create19').onclick=()=>start(false);$('rejoin19').onclick=()=>start(true);
  $('cancel19').onclick=()=>panel.close()
 }
}
function startCrew19(s){
 activateVenues26();$('walk18').onclick();cars=[];cops=[];people=[];escort=false;
 chars[1].x=-20000;
 const van=spawnCar(27,8,PI/2,'#ffab49','sedan');
 online19={token:s.token,seq:s.seq,id:s.id,van,actors:new Map(),pending:null,doors:new Set(),cargo:0,packs:0,jobs:0,live:true};
 document.body.classList.add('crew19');
 $('phoneBtn').textContent='CREW';$('useBtn').onclick=()=>intent19('ride');
 $('interactBtn').onclick=useCrew19;$('fireBtn').onclick=()=>{if(!p.car)intent19('wave')};
 $('pauseBtn').onclick=$('phoneBtn').onclick=()=>openPanel('crew19');
 qualityScale=.68;missionIndex=story.length;
 receive19(s,true);notify('Double Drop · Meet inside Coast Provisions');
 setTimeout(sync19,90)
}
function receive19(s,first=false){
 const n=online19;n.live=true;n.count=s.players.length;n.seq=s.seq;
 day=s.day;weather=s.weather;
 if(s.cash!=null){if(s.jobs>n.jobs&&!s.message)notify('Double Drop · +$175');wallet=s.cash;n.cargo=s.cargo;n.packs=s.packs;n.jobs=s.jobs;n.shop=s.shop;n.heat=s.heat;n.runs=s.runs;n.style=s.style;n.cut=s.cut||0;n.nails=s.nails||0}
 if(s.message)notify(s.message);
 const [x,z,a,speed,damage,fuel,driver,modelId,crush22,dirt26=0,rpm13=850,gear13=1,turn27=0]=s.car;
 const van=n.van;n.driver=driver;if(van.modelId!==modelId)assignModel(van,modelId);van.col=modelId>=157?modelFor(van).paint:'#ffab49';
 restoreDamage22(van,{damage,crush22});
 Object.assign(van,{speed,fuel,rpm13,gear13,steer:turn27*.01,grime26:dirt26*.01,net:{x,z,a},owner:driver?{}:null});
 if(first||dist(van,van.net)>8)Object.assign(van,van.net);
 people=[];const present=new Set();
 for(const [group,rows] of [[true,s.players],[false,s.locals]])for(const [id,x,z,a,step,gait,shirt,skin,riding,wave,name,style,cut,nails] of rows){
  const self=group&&id===n.id,key=(group?'p':'r')+id;
  let q=self?p:n.actors.get(key);
  if(!q)q={x,z,a,hair:'#342722',pants:'#21374a',step:0,id};
  Object.assign(q,{name,net:{x,z,a,step,gait},shirt,skin,car:riding?van:null,wave19:wave,remote19:group});
  if(group){
   q.cut26=cut||0;q.nails26=nails||0;
   const shape=(style>>2)&3;
   q.hair=['#302122','#ac5536','#e0b76c','#c4c7ca'][style&3];
   q.shape=[1,.88,1.15,.96][shape];q.height=[1,1,1,1.08][shape];
   q.pants=style&16?'#131426':'#415777';
   if(style&16)q.shirt=({'#29cdb8':'#095d60','#ee7553':'#932944','#d5a5ff':'#523780','#efcf71':'#b97832'})[shirt]||shirt
  }
  if(self){
   if(first||dist(p,q.net)>3){Object.assign(p,q.net);camYaw=a;camPos=[x,3,z-4]}
   if(!riding)velocity=0
  }else{n.actors.set(key,q);present.add(key);people.push(q)}
 }
 for(const key of n.actors.keys())if(!present.has(key))n.actors.delete(key);
 for(const q of n.doors)q.open18=false;
 n.doors.clear();
 for(const [id,open,slide] of s.doors){
  const lot=tide17.parcels[id];lot.open18=open;lot.slide=slide;n.doors.add(lot)
 }
 for(const q of moving18)if(!n.doors.has(q)){q.slide=0;moving18.delete(q)}
 for(const q of n.doors)moving18.add(q);
 n.received=performance.now()
}
function intent19(action){
 const n=online19;
 if(!n||!n.live)return notify('Reconnecting…');
 if(!n.pending)n.pending={action,seq:n.seq+1};else notify('Previous action pending')
}
function controls19(){
 if(paused||document.hidden)return [0,0,0,false];
 return [keys.w||keys.arrowup||keys.accel?1:keys.s||keys.arrowdown||keys.rev?-1:-stick.y||padState19?.up||0,
 keys.a||keys.arrowleft?1:keys.d||keys.arrowright?-1:-stick.x||padState19?.left||0,camYaw,!!(padState19?.run||keys.shift||keys.sprint||p.car&&keys.fire)]
}
async function sync19(){
 const n=online19;if(!n||n.closed)return;
 const start=performance.now();
 try{
  const s=await post19({token:n.token,input:controls19(),...n.pending});
  if(n.closed||n!==online19)return;
  if(n.pending&&s.seq>=n.pending.seq)n.pending=null;
  receive19(s)
 }catch(e){
  if(n.closed||n!==online19)return;
  n.live=false;
  if(e.message==='401')try{
   const s=await post19({token:n.token,join:true});if(n.closed||n!==online19)return;receive19(s,true);
   if(n.pending&&s.seq>=n.pending.seq)n.pending=null
  }catch{}
 }
 if(n===online19&&!n.closed)setTimeout(sync19,n.live?Math.max(38,(paused?350:100)-(performance.now()-start)):1100)
}
function crewTick19(dt){
 elapsed+=dt;if(toastUntil<elapsed)$('toast').classList.remove('show');
 const n=online19;if(!n.live)return;
 const mix=1-Math.exp(-dt*18);
 const [up,left,yaw,run]=controls19();
 const lag=Math.min(.14,(performance.now()-n.received)/1000);
 for(const q of [n.van,...people,p]){
  const t=q.net;let dx=0,dz=0;
  if(q===p&&!p.car){
   const f=(run?5.85:2.54)*lag/Math.max(1,Math.hypot(up,left));
   dx=f*(Math.sin(yaw)*up+Math.cos(yaw)*left);dz=f*(Math.cos(yaw)*up-Math.sin(yaw)*left);
   if(worldSolid(p,t.x+dx,t.z+dz))dx=dz=0
  }
  if(q===n.van){dx=lag*q.speed*Math.sin(t.a);dz=lag*q.speed*Math.cos(t.a);if(worldSolid(q,t.x+dx,t.z+dz,t.a))dx=dz=0}
  q.x=lerp(q.x,t.x+dx,mix);q.z=lerp(q.z,t.z+dz,mix);q.a+=wrap(t.a-q.a)*mix;
  if(t.step!=null){q.gait=t.gait;q.step+=wrap(t.step-q.step)*mix}
  if(q.car){q.x=n.van.x;q.z=n.van.z;q.a=n.van.a}
 }
 if(p.car){velocity=Math.abs(p.car.speed);if(elapsed-yawTouched>1.8)camYaw+=wrap(p.car.a-camYaw)*dt*3}
 if(gpsWaypoint&&dist(p,gpsWaypoint)<5)gpsWaypoint=null;
 stepFX9(dt)
}
function crewGoal19(){
 const q=destination26();
 return indoor18()===q?station19(q,1):q.shop
}
function crewAction19(){
 if(doorway18())return 'door';
 const q=indoor18();if(!counter18(q))return 'wave';
 if(q.venue26)return 'visit';
 return q.id===108&&!online19.cargo?'collect':q.id===109&&online19.cargo?'deliver':'buy'
}
function useCrew19(){
 if(paused)return;
 const act=crewAction19();
 if(act==='visit'){openPanel('crew19');counterPanel26($('panelContent'),indoor18())}
 else intent19(act)
}
function crewHud19(){
 const n=online19,act=crewAction19(),ride=p.car?n.driver===n.id?'Driver':'Passenger':'On foot';
 $('missionCounter').textContent=n.live?crewTitle24()+'  /  '+n.count+' ONLINE':'RECONNECTING';
 $('jobTitle').textContent=destination26().shop.brand;
 $('jobText').textContent=n.cargo===4?'Visit the receiving counter to hand over towels.':n.cargo===2?'Meet the fence at the counter.':n.cargo===3?'Deliver supplies at the counter.':n.cargo?'Deliver together at the counter.':n.shop?'Open CREW at the counter for contracts.':'Collect a crate or open CREW for businesses.';
 $('distance').textContent=Math.round(dist(p,crewGoal19()))+' m · '+ride;
 $('interactBtn').textContent=act==='door'?(doorway18().open18?'CLOSE':'OPEN'):act.toUpperCase();
 $('useBtn').textContent=p.car?'EXIT':'RIDE';$('fireBtn').textContent=p.car?'BRAKE':'WAVE';
 $('hint').textContent='F · '+$('interactBtn').textContent+(act==='buy'?' $12':'')+'    E · '+(p.car?'Exit':'Ride')+'    P · Crew';
 $('hint').style.display='block'
}
function crewTitle24(){return ['DOUBLE DROP','DOUBLE DROP','NIGHT FREIGHT','STOCK RUN','TOWEL EXCHANGE'][online19.cargo]}
function crewPanel19(out){
 const n=online19;
 const actions=[];
 const add=(id,title,info)=>{actions.push(id);return panelButton('ops24'+id,title,info)};
 let business=n.shop?'<h3>'+['','Blue Fin Car Wash','Spin Cycle Laundry'][n.shop]+'</h3><p>'+n.runs+' orders · Heat '+n.heat+'/3</p>':
 '<h3>Open a business</h3><p>Choose one location. Unlock solo orders from Coast Provisions to Daybreak.</p>'+add('wash','Blue Fin Car Wash · $200')+add('laundry','Spin Cycle Laundry · $200');
 if(n.shop&&!n.cargo){
  if(indoor18()?.id===108&&counter18(indoor18())){
   business+=add('linen',n.shop===1?'Wash supplies · +$80':'Fresh linen · +$80','Reduces heat by 2');
   business+=n.heat<3?add('night','Night Freight · +$145','Contraband for the fence · +1 heat'):'<p>Night Freight locked until heat drops.</p>'
  }else business+='<p>Visit the Coast Provisions counter and open CREW to take an order.</p>'
 }
 const garage='<h3>Crew garage</h3><p>Swap the empty car in the Coast Provisions pickup bay. Damage and fuel carry over.</p>'+crewRides24.map((m,i)=>add(['coupe','truck','sport','rally','touring','executive'][i],m.name,m.hp+' hp · '+m.drive)).join('');
 out.innerHTML='<h2>Harbor City Online</h2><p>'+[p,...people.filter(q=>q.remote19)].map(q=>q.name).join(' · ')+'</p><p>'+n.jobs+' deliveries · '+n.packs+' supply packs · $'+wallet+'</p><p>Collect a crate each at Coast Provisions. Meet inside Daybreak Market to earn $175 each. E boards the crew car. F operates doors and counters. Time continues while this menu is open.</p>'+
 panelButton('go19','Resume')+panelButton('display26','Advanced display')+'<h3>Visit a storefront</h3>'+pins26().map(v=>panelButton('pin26'+v.id,v.name,Math.round(dist(p,v))+' m · Set GPS')).join('')+business+'<h3>Personal style</h3>'+add('salon','Hair color · $15','Next · '+['Espresso','Copper','Honey','Silver'][(n.style+1)&3])+add('outfit','Change to '+(n.style&16?'day':'night')+' fit · $15')+garage+panelButton('accessCrew19','Controls &amp; access')+panelButton('car19','Find the car',Math.round(dist(p,n.van))+' m away')+panelButton('meet19','Return to Coast Provisions')+panelButton('recall19','Recall empty car','At Coast Provisions, when the car is stopped')+
 panelButton('service19','Service stopped car · 1 pack','Stand beside it for 40% fuel and up to 30% repair')+
 (counter18(indoor18())?panelButton('pack19','Purchase a supply pack · $12'):'')+panelButton('exit19','Leave session');
 for(const v of pins26())$('pin26'+v.id).onclick=()=>navigatePlace(v);
 for(const id of actions)$('ops24'+id).onclick=()=>{intent19(id);closePanel()};
 $('recall19').onclick=()=>{intent19('recover');closePanel()};
 $('service19').onclick=()=>{intent19('repair');closePanel()};
 if(counter18(indoor18()))$('pack19').onclick=()=>{intent19('buy');closePanel()};
 $('display26').onclick=()=>edit26(out);$('go19').onclick=closePanel;$('accessCrew19').onclick=()=>openPanel('access19');$('car19').onclick=()=>navigatePlace({...n.van,name:'Crew car'});
 $('meet19').onclick=()=>{intent19('return');closePanel()};
 $('exit19').onclick=async()=>{n.closed=true;try{await post19({token:n.token,leave:true})}catch{}location.reload()}
}
