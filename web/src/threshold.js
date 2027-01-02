'use strict';
// Local building coordinates. U runs along the facade, V runs inward.
// All doors, furniture, fixtures and collision use the same transform.
const buildings18=new Map(),moving18=new Set(),rooms18=new Map();
function register18(q){
 q.width18=q.axis?q.d:q.w;q.depth18=q.axis?q.w:q.d;
 q.fx=q.x+(q.axis?q.side*q.w*.5:0);q.fz=q.z+(q.axis?0:q.side*q.d*.5);
 q.slide=0;q.open18=false;
 const k=Math.floor(q.fx/32)*2048+Math.floor(q.fz/32);
 if(!buildings18.has(k))buildings18.set(k,[]);
 buildings18.get(k).push(q)
}
function coords18(q,u,v){
 return q.axis?{x:q.fx-q.side*v,z:q.fz+u}:{x:q.fx+u,z:q.fz-q.side*v}
}
function u18(q,x,z){return q.axis?z-q.z:x-q.x}
function v18(q,x,z){return q.side*(q.axis?q.fx-x:q.fz-z)}
function indoor18(o=p){
 if(o.car||interior)return null;
 const grid=obstacleGrid.get(Math.floor(o.x/OBST_GRID)*2048+Math.floor(o.z/OBST_GRID));
 if(grid)for(const q of grid)if(q.width18&&Math.abs(q.x-o.x)<q.w/2&&Math.abs(q.z-o.z)<q.d/2)return q;
 return null
}
function doorway18(o=p,range=3.75){
 if(o.car||interior)return null;
 let best=null,gap=range;
 for(let i=Math.floor((o.x-range)/32);i<=Math.floor((o.x+range)/32);i++)
 for(let j=Math.floor((o.z-range)/32);j<=Math.floor((o.z+range)/32);j++)
 for(const q of buildings18.get(i*2048+j)||[]){
  let d=Math.hypot(o.x-q.fx,o.z-q.fz);
  if(d<gap){gap=d;best=q}
 }
 return best
}
function title18(q){
 return q.shop?.brand||({office:'Office lobby',flats:'Apartment lobby',villa:'House',duplex:'Duplex'})[q.style]+' · '+(q.seed%989+10)
}
function doorAction18(q,open){
 if(open&&q.shop&&!open17(q.shop)&&indoor18()!==q){notify('Closed · '+q.shop.times);return false}
 if(!open&&(q.visitor&&Math.abs(v18(q,q.visitor.x,q.visitor.z))<1.6||chars.some(o=>Math.abs(u18(q,o.x,o.z))<1.55&&Math.abs(v18(q,o.x,o.z))<.8))){
  notify('Step clear of the doorway');return false
 }
 if(open!==q.open18)oneShot14({x:q.fx,z:q.fz},'latch',.55);
 q.until=elapsed+8;q.open18=open;moving18.add(q);
 if(open)room18(q);
 return true
}
function stepDoors18(dt){
 for(const q of moving18){
  const near=q.visitor&&Math.abs(v18(q,q.visitor.x,q.visitor.z))<2||chars.some(o=>!o.car&&Math.hypot(o.x-q.fx,o.z-q.fz)<3.7);
  if(near)q.until=elapsed+6;
  if(!near&&elapsed>=q.until)q.open18=false;
  q.slide=clamp(q.slide+(q.open18?1:-1)*dt*2.65,0,1);
  if(!q.slide&&!q.open18)moving18.delete(q)
 }
}
function obstacle18(q,x,z,r){
 const u=u18(q,x,z),v=v18(q,x,z);
 if(v<r+.12)return !(Math.abs(u)+r<q.slide*1.08);
 if(Math.abs(u)+r>=q.width18/2-.12||v+r>=q.depth18-.12)return true;
 for(const o of room18(q).blocks)if(Math.abs(o.u-u)<o.w+r&&Math.abs(o.v-v)<o.d+r)return true;
 return false
}
function counter18(q,o=p){
 return q?.shop&&Math.abs(u18(q,o.x,o.z))<2.75&&Math.abs(v18(q,o.x,o.z)-q.depth18*.63)<2.5
}
function use18(){
 if(interior||p.car)return false;
 const q=doorway18();
 if(q){doorAction18(q,!q.open18);return true}
 const room=indoor18();
 if(!room)return false;
 if(home19(room)){housing19(room);return true}
 if(scan19(room))return true;
 if(counter18(room)){
  if(!open17(room.shop))notify('Counter closed · '+room.shop.times);
  else{stamp19(room);selectedService=room.shop;openPanel('interiorService')}
 }else notify(room.shop?'Walk up to the counter':title18(room)+' · Return to the front door to leave');
 return true
}
function prompt18(){
 if(interior||p.car)return '';
 const q=doorway18();
 if(q)return q.open18?'CLOSE':q.shop&&!open17(q.shop)&&indoor18()!==q?'LOCKED':'OPEN';
 const room=indoor18();
 if(home19(room))return town19.homes[room.id]?'HOME':'PROPERTY';
 if(room&&town19.task?.id===room.id&&dist(p,shiftGoal19())<1.08)return 'PACK';
 return room?(counter18(room)?'COUNTER':'INSIDE'):''
}
function hint18(action){
 const q=doorway18()||indoor18();
 if(!q)return '';
 const where=title18(q);
 if(action==='INSIDE')return where+(q.shop?' · Walk to the counter':' · Explore');
 if(action==='LOCKED')return where+' · Closed · '+q.shop.times;
 if(action==='CLOSE')return 'Walk through · F to close · '+where;
 return 'F / '+action+' · '+where
}
function block18(q,u,y,v,w,h,d,c){
 const pos=coords18(q,u,v);
 box(pos.x,y,pos.z,q.axis?d:w,h,q.axis?w:d,c)
}
function room18(q){
 let room=rooms18.get(q);
 if(room){if(rooms18.size>=10&&room.used!==elapsed){rooms18.delete(q);rooms18.set(q,room);room.used=elapsed}return room}
 const old=vertices;vertices=[];
 const blocks=[],a=q.width18*.5,b=q.depth18,s=q.seed%2?1:-1;
 const home=q.style==='villa'||q.style==='duplex',food=q.shop?.kind==='food',office=q.style==='office';
 const oak=['#9f6846','#8c6145','#926453','#bc9061'][q.seed%4];
 const accent=tones19[town19.homes[q.id]?.color]||['#337978','#ba6044','#446478','#9d4a3e','#5a6b54'][(q.seed>>4)%5];
 const ivory='#ebddc7',dark='#26333e',brass='#cea568',light=lampColor10('#ffe1a4');
 const prop=(u,v,w,d,y,h,c,solid=false)=>{
  block18(q,u,y,v,w,h,d,c);if(solid)blocks.push({u,v,w:w/2,d:d/2})
 };
 const floor=.154;
 const furnish=(u,v,w,d,h,c)=>prop(u,v,w,d,floor,h,c,true);
 const panel=(u,v,w,d,c)=>furnish(u,v,w,d,2.97,c);
 // Recessed inner shell, split at the same threshold as the exterior.
 prop(0,b/2,a*2-.04,b-.04,.126,.028,home?oak:'#bfbab0');
 prop(0,b/2,a*2-.04,b-.04,3.11,.075,'#e4decb');
 prop(0,b-.066,a*2-.08,.09,.14,3,accent);
 for(const k of [-1,1]){
  prop(k*(a-.065),b/2,.09,b-.08,.14,3,ivory);
  prop(k*(a+1.12)/2,.07,a-1.12,.09,.14,3,ivory);
  prop(k*(a-.132),b/2,.05,b-.12,.15,.16,oak);
  prop(k*a*.44,b*.5,1.66,.52,3.005,.09,light);
  prop(k*(a-.138),b*.46,.045,2.85,1.2,1.23,dark);
  prop(k*(a-.17),b*.46,.03,2.68,1.275,1.08,k<0?'#628f9e':'#ce8c60');
  prop(k*(a-.193),b*.46,.02,2.68,1.28,.42,k<0?'#2e5f73':'#80513c')
 }
 prop(0,.07,2.26,.09,2.57,.58,ivory);
 prop(0,1,2.42,1.6,.156,.012,'#524e46');
 prop(0,1,1.92,.095,.17,.01,brass);
 function sofa(u,v){
  furnish(u,v,2.84,1,.38,accent);
  for(let k of [-1,1]){
   prop(u+k*.635,v,1.22,.79,.53,.16,'#d9bd95');
   prop(u+k*1.32,v,.2,1,.52,.37,accent)
  }
  prop(u,v+.43,2.82,.18,.51,.71,accent)
 }
 function table(u,v,w,d){
  prop(u,v,w,d,.844,.1,oak,true);
  for(let i of [-1,1])for(let j of [-1,1])prop(u+i*(w/2-.13),v+j*(d/2-.13),.095,.095,.16,.69,dark);
  prop(u+.13,v,.29,.29,.95,.23,ivory);
  prop(u+.13,v,.43,.42,1.18,.27,'#46755b')
 }
 function shelves(u,v){
  furnish(u,v,.76,3.68,1.96,oak);
  for(let h=0;h<4;h++){
   prop(u-Math.sign(u)*.31,v,.32,3.52,.27+h*.44,.37,dark);
   for(let i=0;i<8;i++)prop(u-Math.sign(u)*.46,v-1.53+i*.43,.25,.29,.28+h*.44,.19+(i+h)%3*.055,[ivory,brass,accent,'#7b9775'][(i+h)%4])
  }
 }
 if(home){
  prop(s*a*.45,b*.36,4.15,4.65,.156,.013,'#ddc5a2');
  sofa(s*a*.45,b*.48);table(s*a*.45,b*.29,1.95,.86);
  furnish(-s*(a-.63),b*.34,.92,4.74,.91,ivory);
  prop(-s*(a-.63),b*.34,.99,4.81,1.07,.07,dark);
  prop(-s*(a-.63),b*.34,.69,.94,1.15,.055,'#889699');
  furnish(-s*(a-.75),b*.34+3,1.19,1.06,2.16,'#a7b0b2');
  panel(s*(a*.5+1.05),b*.62,a-2.1,.15,ivory);
  panel(-s*(a*.5+1.05),b*.62,a-2.1,.15,accent);
  panel(0,b*.88,.15,b*.24,ivory);
  // Counter fittings, two framed prints and a recessed reading light.
  const sink=-s*(a-.63);
  prop(sink,b*.34,.52,.76,1.206,.018,'#53616a');
  prop(sink-.24*s,b*.34+.43,.045,.05,1.16,.34,brass);
  prop(sink-.24*s,b*.34+.27,.045,.37,1.48,.045,brass);
  for(const j of [-1,1]){
   const frame=s*(a*.52+j*.55);
   prop(frame,b*.62-.1,.9,.054,1.32,1.18,oak);
   prop(frame,b*.62-.14,.77,.035,1.39,1.04,j>0?'#65858c':'#c38862');
   prop(frame,b*.62-.16,.78,.025,1.39,.33,accent)
  }
  const bed=s*a*.51;
  prop(bed,b-.17,2.5,.15,.54,1.03,oak);
  prop(bed,b-.28,1.25,.1,1.76,.086,light);
  furnish(bed,b-1.72,2.33,2.92,.49,oak);
  prop(bed,b-1.72,2.26,2.84,.64,.27,ivory);
  prop(bed,b-2.18,2.28,1.92,.92,.09,accent);
  for(const k of [-1,1])prop(bed+.57*k,b-.78,1,.54,.93,.19,'#fff2dc');
  shelves(-s*(a-.57),b-2.28);
  table(-s*a*.42,b-1.7,1.6,1.1)
 }else{
  const v=b*.63;
  furnish(0,v,4.9,1.05,1.06,oak);
  prop(0,v,5.03,1.18,1.22,.094,ivory);
  prop(0,v-.541,4.66,.022,.275,.03,brass);
  for(let i=-5;i<=5;i++)prop(i*.407,v-.54,.035,.02,.31,.86,accent);
  if(q.shop){
   for(let i=0;i<3;i++){
    if(i===1&&(q.venue26||q.seed%7===0))continue;
    const u=(i-1)*1.85;
    prop(u,v-.578,.95,.06,.67,.36,tones19[i]);
    for(let j=0;j<=i;j++)prop(u+(j-i/2)*.16,v-.62,.067,.035,.755,.18,ivory)
   }
   // Counter pendant lights, price rails and product displays.
   for(const k of [-1,1]){
    const u=k*1.65;
    prop(u,v,.03,.03,2.59,.5,dark);
    prop(u,v,.56,.42,2.4,.21,accent);
    prop(u,v,.49,.38,2.36,.045,light);
    const z=b-.46;
    prop(u,z,2.84,.48,.24,2.26,dark,true);
    for(let j=0;j<3;j++){
     prop(u,z-.2,2.78,.31,.58+.58*j,.065,brass);
     for(let i=-3;i<=3;i++)if(!town19.shops[q.id]||i+3<Math.ceil(town19.shops[q.id].stock/6))prop(u+i*.37,z-.29,.27,.24,.65+.58*j,.31+(i+j+3)%3*.057,[accent,ivory,brass,'#a74739'][(i+j+3+q.seed)%4])
    }
   }
   prop(-1.33,v,.93,.53,1.32,.12,oak);
   for(let k=0;k<4;k++)prop(-1.64+k*.205,v,.16,.18,1.45,.23,k%2?accent:brass)
  }
  prop(.95,v,.14,.14,1.31,.31,dark);
  prop(.95,v,.81,.1,1.58,.49,dark);
  prop(.95,v-.065,.72,.035,1.64,.38,'#6aabbd');
  for(const k of [-1,1]){
   const u=k*a*.57;
   if(q.venue26)furniture26(q,k,a,b,prop,furnish);
   else if(food){table(u,b*.36,1.35,1.22);
    for(let t of [-1,1]){furnish(u,b*.36+t*1.15,.6,.62,.45,accent);prop(u,b*.36+t*1.41,.6,.1,.6,.56,oak)}
   }else if(q.shop?.kind==='wardrobe'){
    furnish(u,b*.34,.94,3.4,.16,oak);
    for(let j=-3;j<=3;j++)prop(u,b*.34+j*.42,.82,.3,.54,1.14,[accent,ivory,brass,dark][Math.abs(j)])
   }else if(q.shop)shelves(k*(a-.57),b*.38);
   else{sofa(u,b*.43);table(u,b*.29,1.73,.68)}
   if(office||q.style==='flats'){
    prop(k*1.7,b-.145,2.57,.11,.16,2.53,'#737f84');
    prop(k*1.7,b-.23,.046,.04,.16,2.53,dark)
   }else shelves(k*(a-.56),b-2.24)
  }
  if(q.shop){
   if(q.venue26||q.seed%7===0)crest27(q,v);
   const clerk=coords18(q,0,v+1.13);
   const person={...clerk,a:angle(clerk,{x:q.fx,z:q.fz}),step:0,gait:0,shirt:accent,skin:q.seed%3?'#aa704d':'#e1ad8f',pants:dark,hair:'#41302b',height:1,shape:1,styleIndex:1};
   human(person);blocks.push({u:0,v:v+1.13,w:.3,d:.3})
  }
 }
 room={blocks,mesh:new Float32Array(vertices)};vertices=old;
 if(rooms18.size>=10)rooms18.delete(rooms18.keys().next().value);
 rooms18.set(q,room);return room
}
function drawDoors18(visible){
 const inside=indoor18();
 for(let i=Math.floor((p.x-100)/32);i<=Math.floor((p.x+100)/32);i++)
 for(let j=Math.floor((p.z-100)/32);j<=Math.floor((p.z+100)/32);j++)
 for(const q of buildings18.get(i*2048+j)||[]){
  if(inside!==q&&(inside&&!inside.slide||!visible(q,19,99)))continue;
  if(!inside&&q.shop&&graphics!=="LOW"&&qualityScale>=.56&&Math.hypot(q.fx-p.x,q.fz-p.z)<prefs26.distance)packets15.push(display26(q));
  if(!inside&&q.shop&&q.id!==108&&q.id!==109&&dist(q,p)<46)packets15.push(signage19(q));
  if(q.slide||inside===q)packets15.push(room18(q).mesh);
  else if(!inside&&Math.hypot(p.x-q.fx,p.z-q.fz)<4.5)room18(q);
  let slide=q.slide*1.12;
  for(const k of [-1,1]){
   const u=k*(.55+slide);
   block18(q,u,.065,-.158,1.1,2.53,.088,q.shop?'#294e59':q.style==='office'?'#526276':'#68483a');
   if(dist(p,q)<39){
    if(q.id===108||q.id===109)face21(q,-u-.44,.39,-u+.44,2.38,.24,45+q.id-108);else block18(q,u,1.23,-.212,.87,1.13,.036,q.shop?'#7cabb6':'#af8965');
    block18(q,u-k*.39,1.04,-.273,.048,.49,.062,'#f3c382');
    block18(q,u-k*.39,1.04,-.088,.048,.49,.062,'#f3c382')
   }
  }
 }
}
// Clip the follow camera continuously from the player toward its desired
// location. A closed wall in between matters even if both ends are clear.
function camera18(eye,focus){
 if(p.car||scene||firstPerson())return;
 const room=indoor18(),door=doorway18();
 if(!room&&!door)return;
 const dx=eye[0]-p.x,dz=eye[2]-p.z,n=Math.hypot(dx,dz)||1;
 let d=Math.min(n,room?3.7:5.4);
 for(let r=.12;r<=d;r+=.1){
  if(blocked(p.x+dx*r/n,p.z+dz*r/n,.14,true)){d=Math.max(.06,r-.19);break}
 }
 eye[0]=p.x+dx*d/n;eye[2]=p.z+dz*d/n;
 eye[1]=Math.min(2.27,1.65+d*.18);
 focus[1]=1.33-camPitch*.45
}
// Aim the companion at the opening before following a player inside or out.
function escort18(b){
 const source=indoor18(b),target=indoor18(p);
 if(source===target)return null;
 const q=source||target;
 const across=Math.abs(u18(q,b.x,b.z)),depth=v18(q,b.x,b.z);
 if(source&&!q.open18&&Math.abs(depth)<2.7)doorAction18(q,true);
 if(across>.52&&Math.abs(depth)>.45)return coords18(q,0,source?1.05:-1.05);
 return coords18(q,0,source?-1.35:1.35)
}
// Steer the companion to one side when a player doubles back in an aisle.
function yield18(b,dt){
 if(!escort||b.car||p.car||dist(p,b)>5.5)return;
 const room=indoor18(b),front=room||doorway18(b);
 if(!front||front!==(indoor18()||doorway18()))return;
 const u=u18(front,b.x,b.z),v=v18(front,b.x,b.z);
 if(Math.abs(u)>1.44||Math.abs(v)<.93||Math.abs(u-u18(front,p.x,p.z))>1.31)return;
 const dir=u>0?1:-1,d=dir*dt*2;
 const dx=front.axis?0:d,dz=front.axis?d:0;
 if(!bodyBlock(b,b.x+dx,b.z+dz))moveEntity(b,dx,dz);
 else moveEntity(b,-dx,-dz)
}

// Raised ceramic crest on the front of the shop counter.
// Sampling the baked texels at mesh vertices avoids another texture unit.
function crest27(q,b){
 if(noGpu20)return;
 const [n,data]=relief27,grid=[];
 const flip=q.axis?-q.side:q.side;
 block18(q,0,.395,b-.65,.74,.74,.08,'#b2854f');
 for(let i=0;i<n*n;i++){
  const pick=k=>parseInt(data.slice(18*i+2*k,18*i+2*k+2),16)/255;
  const pos=coords18(q,flip*(i%n/(n-1)-.5)*.69,b-.696-pick(3)*.055);
  const x=(pick(4)*2-1)*flip,y=pick(5)*2-1,z=(pick(6)*2-1)*q.side;
  const green=100+Math.round(pick(8)*63)+.9*pick(1);
  grid.push([[pos.x,1.11-Math.floor(i/n)/(n-1)*.69,pos.z],q.axis?[z,y,x]:[x,y,z],[pick(0),green,pick(2)]]);
  // Bake small cavity occlusion directly into the glaze.
  const c=grid[i][2],ao=pick(7);
  c[0]*=ao;c[2]*=ao;c[1]=Math.floor(green)+(green%1)*ao
 }
 for(let i=0;i<n*(n-1);i++)if(i%n<n-1){
  for(const j of [i,i+n,i+1,i+1,i+n,i+n+1])vert(...grid[j])
 }
}
