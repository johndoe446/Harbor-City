'use strict';
// Persistent places and activity routes. No per-building actors or textures.
const tide17={parcels:[],shops:[],routes:[],residents:new Map(),counts:{},streets:[],seed:175501,clock:-1};
function rnd17(){
 const t=tide17;
 t.seed=(Math.imul(t.seed,1664525)+1013904223)>>>0;
 return t.seed/4294967296;
}
const brands17=[
 ['Sunrise Bakery','food',5,16,'#ff9964','Cinnamon rolls, coffee and lunch'],
 ['Daybreak Market','market',0,24,'#47e0be','Groceries and everyday supplies'],
 ['Pearl & Pine','wardrobe',9,21,'#d6acf8','Local clothing and accessories'],
 ['Pier 7 Noodles','food',11,23,'#fe7666','Noodle bowls and late dinners'],
 ['Moonlight Deli','food',16,3,'#ef8bbb','Late-night sandwiches and coffee'],
 ['Harbor Market','market',7,22,'#f5ce66','Neighborhood grocery store']
];
function open17(q,h=day){
 return q.opens<q.closes?h>=q.opens&&h<q.closes:h>=q.opens||h<q.closes
}
function parcel17(x,z,w,d,h,style,side,axis,name,core=false){
 const id=tide17.parcels.length,seed=Math.floor(rnd17()*100000);
 let q={x,z,w,d,h,style,side,axis,id,seed,core,tint:seed%6};
 register18(q);tide17.parcels.push(q);obstacles.push(q);
 tide17.counts[style]=(tide17.counts[style]||0)+1;
 if(!core)urbanBlocks.push(q);
 if(style==='store'){
  const b=seed%brands17.length,[brand,kind,opens,closes,tint,desc]=brands17[b];
  const fmt=t=>String(t).padStart(2,'0')+':00';
  const times=closes===24?'Open 24 hours':fmt(opens)+' – '+fmt(closes);
  const pos=axis?{x:x+side*(w/2+2.15),z}:{x,z:z+side*(d/2+2.15)};
  const combo=[['Roll & coffee',14],['Lunch box',18],null,['Ginger ramen',22],['Hot pastrami',19],['Soup & salad',17]][b];
  const alt=['Croissant & tea', 'Beach picnic', '', 'Pork dumplings', 'Midnight melt', 'Market wrap'][b];
  const local=(seed>>8)%2;
  const title=local?['Saffron Bread','Coast Provisions','Vela Apparel','Juniper Kitchen','Night Owl','Bay Grocer'][b]:brand;
  q.shop={...pos,meal:local?alt:combo?.[0],cost17:combo?combo[1]+2*local:0,name:title+' · '+name,id:'tide'+id,kind,opens,closes,brand:title,tint,times,description:local&&alt?alt+' · $'+(combo[1]+2)+' · '+times:desc+' · '+times,category:'service',symbol:'C',glyph:kind==='market'?'service':kind,lot:q.id};
  tide17.shops.push(q.shop)
 }
 if(core)drawParcel17(q);else deferSector(x,z,()=>drawParcel17(q));
 return q
}
function drawParcel17(q){
 const {x,z,w,d,h,style,side:s,axis,seed,core}=q;
 const span=axis?d:w,depth=axis?w:d;
 const paint=['#f2ceac','#ccdfdd','#f2dfc4','#9bbfb9','#ecc4b4','#dbc9a6'][seed%6];
 const shade=['#543f43','#50606a','#7c5544','#496a6e','#985d49'][(seed>>4)%5];
 const house=style==='villa'||style==='duplex';
 const office=style==='office';
 const loc=(u,y,v)=>axis?[x+s*(depth/2+v),y,z+u]:[x+u,y,z+s*(depth/2+v)];
 const piece=(u,y,v,a,b,c,col)=>box(...loc(u,y,v),axis?c:a,b,axis?a:c,col);
 const front=(u,y,v,a,b,col)=>quad(loc(u-a/2,y,v),loc(u+a/2,y,v),loc(u+a/2,y+b,v),loc(u-a/2,y+b,v),axis?[s,0,0]:[0,0,s],col);
 const ground=core?.145:.026;
 if(!core)surface(x-w/2-.5,z-d/2-.5,w+1,d+1,.022,house?'#83a077':'#9e9e97');
 elevation11(x,z,w,d,h,paint,office?'office':house?'house':'shop',q);
 envelope26(q,piece,front,span,depth);
 for(let k of [-1,1])piece(k*1.146,.05,.04,.105,2.57,.19,'#35414a');
 piece(0,2.565,.04,2.4,.115,.19,'#35414a');
 if(q.id===108||q.id===109)return market21Store(q);
 if(house){
  const ridge=h+1.4+seed%4*.19;
  const a=x-w/2-.34,b=x+w/2+.34;
  for(let k of [-1,1]){
   let e=z+k*(d*.5+.32);
   quad([a,h,e],[b,h,e],[b,ridge,z],[a,ridge,z],[0,.94,k*.34],shade);
   let end=x+k*w/2;
   tri([end,h,z-d/2],[end,ridge,z],[end,h,z+d/2],[k,0,0],paint)
  }
  piece(0,ground,.94,span*.55,.035,1.88,'#d6cabe');
  piece(0,2.7,.94,span*.58,.14,2.08,shade);
  for(const k of [-1,1])piece(k*span*.24,.24,1.64,.14,2.46,.14,'#fff2d8');

  if(seed%3===1)piece(-span*.32,h-.35,-depth*.54,.66,3,.84,'#ab7664');
  if(seed%2)piece(-span*.38,ground,1.1,1.8,.64,.76,'#386856')
 }else{
  piece(0,h,-depth/2,span+.32,.3,depth+.32,shade);
  if(office&&seed%3===0){
   let top=2+seed%7;
   piece(0,h+.3,-depth*.5,span*.74,top,depth*.67,'#476171');
   piece(0,h+.3+top,-depth*.5,span*.77,.22,depth*.69,'#bdc6bd');
   piece(0,h+top,-depth*.5,.2,4,.2,'#c7b7ab')
  }else piece(span*.14,h+.3,-depth*.5,2.1,1.08,2.8,'#92a0a1');
  for(let k of [-1,1]){
   if(q.shop){
    const hours=(q.shop.closes-q.shop.opens+24)%24||24;
    const tag=7+q.shop.opens+(hours+.35)/32;
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
     vert(loc(k*(1.3+(span*.46-1.3)*i),.24+2.48*j,.078),axis?[s,0,0]:[0,0,s],[3*i,j,tag])
   }
   for(let j=1;j<=3;j++)front(k*(1.3+(span*.46-1.3)*j/3),.2,.097,.11,2.56,'#50616c')
  }
  let awning=q.shop?lampColor10(q.shop.tint):paint;
  piece(0,2.93,.7,span*.92,.18,1.5,shade);
  front(0,2.74,1.47,span*.92,.37,awning);
  if(q.shop){
   if(q.stop19)tower19(q);
   for(let i=-3;i<=3;i++)front(i*span*.125,2.75,1.49,span*.052,.35,'#fff0d8');

   piece(-span*.37,.19,1.15,.86,.98,.33,'#233b40');
   front(-span*.37,.64,1.33,.68,.26,awning)
  }else if(style==='flats'){
   for(let y=3.2;y<h-1;y+=3.2){
    piece(0,y,.54,span*.8,.15,1.1,paint);
    front(0,y+.15,1.09,span*.8,.86,'#55727b');
    front(0,y+.99,1.12,span*.8,.08,'#d2c9b3')
   }
  }
 }
}
// Walkable frontage, occupied lots and plazas share the same dimensions.
function cityBlock17(i,j,x,z){
 const metro=i>=2&&i<=4&&j>=2&&j<=4;
 const name=i===5?'Ocean Drive':metro?'Central City':j<2?'Southbank':i<2?'Cypress':'Northside';
 let alley=(i+j)%2,shops=0;
 for(const sign of [-1,1]){
  const n=metro?2:3;
  for(let a=0;a<n;a++){
   let u= -26+(a+.5)*52/n,v=sign*14.5;
   let X=x+(alley?v:u),Z=z+(alley?u:v);
   let shop=(a===0||a===n-1)&&((i*5+j+a+sign+9)%3===0||i===3&&j===3&&sign<0);
   let style=shop?'store':metro?(a?'office':'flats'):i===5?'flats':a%2?'duplex':'villa';
   let h=style==='office'?19+rnd17()*39:style==='flats'?10+Math.floor(rnd17()*4)*3.2:shop?4.45+(i%3)*3.2:4+(a%2)*3.15;
   const span=52/n-2.2,depth=16+rnd17()*4;
   parcel17(X,Z,alley?depth:span,alley?span:depth,h,style,sign,alley,name,true);
   if(shop)shops++;
  }
 }
 for(const s of [-1,1]){
  palm(x+s*26,z+25,5+(i%4));lamp(x+s*25,z-26);
  for(const u of [-22,22])parklet27(x+u,z+s*26,s,i*7+j*3+(u>0?1:0)+(s>0?5:0))
 }
 footLoop17(x,z,29.2,29.2,name,shops>0,true);
}
function blocks17(source=COAST.blocks){
 for(const block of source){
  const {x,z,w,d,i,j,borough:b}=block;
  const id=b.id*251+(i+10)*17+j+10,main=j===0||j===-1;
  const business=main||b.kind==='metro'||id%6===0;
  let occupied=0;
  const n=business?3:4;
  for(let row of [0,1])for(let col=0;col<n;col++){
   const side=row===0?-1:1,span=(w-27)/n;
   const xx=x+13.5+span*(col+.5),zz=z+(row?d-24:24)+rnd17()*2-1;
   const W=span-2.5-rnd17()*1.4,D=13+rnd17()*5;
   if(!coastLand(xx,zz)||coastRoad(xx,zz,Math.hypot(W,D)/2+2))continue;
   if(![[-1,-1],[1,-1],[-1,1],[1,1]].every(([sx,sz])=>coastLand(xx+sx*(W/2+1),zz+sz*(D/2+3))))continue;
   if(COAST.anchors.some(([ax,az])=>Math.abs(xx-ax)<36&&Math.abs(zz-az)<41))continue;
   if(regionTowns.some(t=>(Math.abs(xx-t.x)<136&&Math.abs(zz-t.z)<96)||(Math.abs(xx-t.x-210)<46&&Math.abs(zz-t.z-35)<64)))continue;
   let store=business&&(col===1||main&&col===2&&(id+row)%3===0)&&((row===0&&j===0)||(row===1&&j===-1)||id%4===row);
   let style=store?'store':b.kind==='metro'&&main?'office':business&&id%2?'flats':id%3?'villa':'duplex';
   let h=style==='store'?4.3+3.18*(id%2):style==='office'?16+rnd17()*24:style==='flats'?10.2+3.15*(id%4):style==='duplex'?7.1:4.1;
   const cell=coastIndex.get(cellCode(xx,zz));
   if(!cell||cell.blocks.some(k=>Math.abs(k.x-xx)<(W+k.w)/2+1.7&&Math.abs(k.z-zz)<(D+k.d)/2+1.7))continue;
   const q=parcel17(xx,zz,W,D,h,style,side,0,b.name);
   cells(xx-W/2-24,zz-D/2-24,W+48,D+48,c=>c.blocks.push(q));
   occupied++;
  }
  if(occupied){
   const cx=x+w/2,cz=z+d/2;
   const off=main?10:7;
   if(coastLand(cx,z+off)&&coastLand(cx,z+d-off)){
    deferSector(cx,cz,()=>{
     for(let k of [-1,1]){
      surface(x+10,cz+k*(d/2-off)-1.05,w-20,2.1,.058,'#c4bfb1');
      surface(cx+k*(w/2-10)-1,z+off,2,d-off*2,.059,'#c4bfb1');
     }
     if(id%3===0)pine(cx,cz,6+id%5)
    });
    footLoop17(cx,cz,w/2-10,d/2-off,b.name,business,false)
   }
  }
 }
}
function footLoop17(x,z,rx,rz,name,busy,core){
 const stops=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([u,v])=>({x:x+u*rx,z:z+v*rz}));
 tide17.routes.push({x,z,rx,rz,name,stops,busy,core,id:tide17.routes.length})
}

// Resolve building frontage to nearby footpaths. Reject circuits crossing
// water or walls before they can supply pedestrians.
// Stable IDs preserve the original resident and shop iteration order.
function index20(grid,q){
 const key=cellCode(q.x,q.z);
 if(!grid.has(key))grid.set(key,[]);
 grid.get(key).push(q)
}
function around20(grid,x,z,r){
 const result=[];
 for(let i=Math.floor((x-r)/120);i<=Math.floor((x+r)/120);i++)
 for(let j=Math.floor((z-r)/120);j<=Math.floor((z+r)/120);j++){
  const list=grid.get(i*1000+j);if(list)result.push(...list)
 }
 return result
}
function streets17(){
 const t=tide17;
 t.shopGrid=new Map();t.routeGrid=new Map();
 for(const shop of t.shops)index20(t.shopGrid,shop);
 const coreLots=t.parcels.filter(q=>q.core);
 function streetLots(r){
  const lots=new Set();
  cells(r.x-r.rx,r.z-r.rz,r.rx*2,r.rz*2,c=>{for(const lot of c.blocks)lots.add(lot)});
  return [...lots]
 }
 for(const r of t.routes){
  let clear=true;
  for(let j=0;j<8&&clear;j++){
   const a=r.stops[j],b=r.stops[(j+1)%8];
   const steps=Math.ceil(dist(a,b)/1.2);
   for(let k=0;k<steps;k++){
    if(blocked(lerp(a.x,b.x,k/steps),lerp(a.z,b.z,k/steps),.64)){clear=false;break}
   }
  }
  if(!clear)continue;
  r.local=around20(t.shopGrid,r.x,r.z,Math.max(r.rx,r.rz)+1).sort((a,b)=>a.lot-b.lot).filter(s=>Math.abs(r.x-s.x)<r.rx+1&&Math.abs(r.z-s.z)<r.rz+1);
  r.venues=r.local.map(s=>address17(r,t.parcels[s.lot]));
  const lots=r.core?coreLots:streetLots(r);
  r.homes=lots.filter(q=>Math.abs(r.x-q.x)<r.rx&&Math.abs(r.z-q.z)<r.rz&&q.style!=='office'&&!q.shop).map(q=>address17(r,q));
  t.streets.push(r);index20(t.routeGrid,r);
 }
 // If an existing walker starts inside a new building, resolve once.
 for(const q of people){
  if(!blocked(q.x,q.z,.4))continue;
  const pos=closestOpen(q.x,q.z,.55)||nearestJunction(q);
  if(pos){q.x=pos.x;q.z=pos.z;q.home={x:q.x,z:q.z}}
 }
 for(const b of COAST.boroughs){
  for(const sign of [-1,1]){
   const r=COAST.blocks.find(q=>q.borough===b);
   const dx=2*r.w,dz=2*r.d;
   const path=[[b.x-dx,b.z-dz],[b.x-dx,b.z+dz],[b.x+dx,b.z+dz],[b.x+dx,b.z-dz]];
   if(sign<0)path.reverse();
   const off=sign*2.25;
   for(const pt of path){pt[0]+=Math.sign(pt[0]-b.x)*off;pt[1]+=Math.sign(pt[1]-b.z)*off}
   if(path.some(([x,z])=>blocked(x,z,1.4)))continue;
   for(let j=0;j<4;j++){
    const [ax,az]=path[j],[u,v]=path[(j+1)%4];
    const x=lerp(ax,u,sign===1?.62:.29),z=lerp(az,v,sign===1?.62:.29);
    if(blocked(x,z,1.45))continue;
    if(cars.some(c=>Math.hypot(x-c.x,z-c.z)<8))continue;
    const ride=spawnCar(x,z,Math.atan2(u-x,v-z),carColors[(b.id+j*3+(sign===1?1:0))%carColors.length],j===2?'truck':'sedan',true);
    ride.district17=b.id;ride.traffic={path,idx:(j+1)%4};ride.speed=5;ride.cruise=7+(b.id+j)%5;
   }
  }
 }
 populate17(true);
}
// A door and its nearest point on the sidewalk are separate destinations.
function address17(r,q){
 const {x,z,side,axis,w,d}=q;
 const door=q.shop||(axis?{x:x+side*(w/2+2.1),z}:{x,z:z+side*(d/2+2.1)});
 const index=axis?(side<0?7:3):(side<0?1:5);
 const stop=r.stops[index],gate=axis?{x:stop.x,z}:{x,z:stop.z};
 let clear=true;
 for(let i=0;i<=8;i++)if(blocked(lerp(gate.x,door.x,i/8),lerp(gate.z,door.z,i/8),.56))clear=false;
 return {lot:q,clear,index,gate,door:clear?door:gate,shop:q.shop}
}
function resident17(r,j){
 const id=r.id*8+j+5000,h=Math.imul(id,1597334677)>>>0;
 const lane=(h>>>9)%8;
 const house=r.homes[(h>>>16)%r.homes.length];
 const home=house?.index??(h>>>20)%8;
 const venue=r.venues.length?r.venues[j%r.venues.length]:null;
 const job=venue?.index??((home+4)%8);
 let k=(day*(.31+h%15*.02)+lane+.38*j)%8;
 let pose=null;
 for(let i=0;i<8;i++){
  const t=(k+i)%8,a=r.stops[Math.floor(t)],b=r.stops[(Math.floor(t)+1)%8];
  let x=lerp(a.x,b.x,t%1),z=lerp(a.z,b.z,t%1);
  if(people.some(q=>Math.abs(q.x-x)<1.25&&Math.abs(q.z-z)<1.25)||cars.some(q=>Math.abs(q.x-x)<2&&Math.abs(q.z-z)<3)||chars.some(q=>Math.hypot(q.x-x,q.z-z)<2))continue;
  pose={x,z,a:angle(a,b),stop:(Math.floor(t)+1)%8};break
 }
 if(!pose)return null;
 let shift=venue?venue.shop.opens+(h%3):6+h%6;
 const outfit=['#29908b','#ec8652','#dfcd8d','#445477','#b15955','#8e789f','#7e934e','#d4e7e6'];
 const q={...pose,id,loop:r,house,homeIndex:home,workIndex:job,venue,shift,way:1,visits:0,
  shirt:outfit[(h>>>4)%8],pants:['#41506a','#344140','#8a7667','#332e39'][h%4],
  skin:['#d4a681','#995c40','#efbb9b','#734635','#b58060'][(h>>>13)%5],hair:['#2c2520','#986649','#d0a670','#373331'][(h>>>18)%4],
  step:0,speed:1.05+((h>>>6)%8)*.088,panic:0,stumble:0,waitUntil:0,mood:'WALKING',gait:1,
  name:firstNames[(h>>>3)%firstNames.length]+' '+surnames[(h>>>12)%surnames.length],
  role:venue?(venue.shop.kind==='food'?'Barista':'Store clerk'):occupations[(h>>>8)%occupations.length],
  height:.91+(h%17)*.009,shape:.88+(h%20)*.014,styleIndex:h%5,bag:h%6===2,
  home:r.stops[home],work:r.stops[job],rest:r.stops[(home+2)%8],routine:'resident'};
 return q
}
function populate17(force=false){
 const t=tide17;
 if(!force&&elapsed<t.clock&&Math.abs(p.x-t.px)+Math.abs(p.z-t.pz)<32)return;
 t.clock=elapsed+.58;t.px=p.x;t.pz=p.z;
 if(interior)return;
 const night=day<5||day>=23,wet=weather==='STORM'||weather==='RAIN';
 for(let i=people.length-1;i>=0;i--){
  const q=people[i];if(!q.loop)continue;
  const r=q.loop;
  if(dist(r,p)>223||(dist(q,p)>100&&q.retiring)){
   release19(q);t.residents.delete(q.id);people.splice(i,1);fallen9.delete(q)
  }
 }
 for(const r of around20(t.routeGrid,p.x,p.z,156).sort((a,b)=>a.id-b.id)){
  if(Math.abs(r.x-p.x)>153||Math.abs(r.z-p.z)>153||dist(r,p)>156)continue;
  const count=night?(r.busy?2:1):wet?3:r.busy?6:4;
  for(let j=0;j<6;j++){
   const id=r.id*8+j+5000;
   const existing=t.residents.get(id);
   if(existing){existing.retiring=j>=count;continue}
   if(j>=count||t.residents.size>=94)continue;
   const q=resident17(r,j);
   if(q){people.push(q);t.residents.set(id,q)}
  }
 }
}
function residentPlan17(q,h){
 const wet=weather==='STORM'||weather==='RAIN',work=(h-q.shift+24)%24;
 const v=q.venue;
 if(v&&town19.shops[v.lot.id]&&open17(v.shop,h)&&q.visits%2===0)return [v.index,'SHOPPING',6];
 if(work<7.5&&(!v||open17(v.shop,h))){
  if(work>3&&work<4)return [(q.workIndex+2)%8,'ON LUNCH',12];
  return [q.workIndex,'WORKING',15]
 }
 if(h<5.5||h>22.5||q.retiring)return [q.homeIndex,'AT HOME',27];
 if(wet)return [v&&open17(v.shop,h)?v.index:q.homeIndex,'SHELTERING',15];
 if(v&&open17(v.shop,h)&&h>=16&&h<20&&q.visits%2===0)return [v.index,'SHOPPING',6];
 if(h<8.5||h>=18&&h<21)return [(q.homeIndex+3)%8,'JOGGING',3];
 return [(q.homeIndex+5)%8,'ON A WALK',4];
}
function residentStep17(q,dt){
 const r=q.loop,stops=r.stops;
 q.umbrella=(weather==='RAIN'||weather==='STORM')&&!q.panic;
 if(dist(p,q)<1.55&&!p.car&&!q.approach&&elapsed>=(q.social19||0)){q.mood='SOCIAL';q.a=angle(q,p);q.social19=elapsed+9;q.waitUntil=elapsed+1.45;return}
 if(elapsed<q.waitUntil){q.run13*=Math.exp(-dt*8);return}
 let [end,action,wait]=residentPlan17(q,day);
 // Alternate ordinary errands with a scheduled destination, so an
 // entire block does not idle at its work address for a shift.
 if(q.errand!=null){end=q.errand;action=q.visits%2?'CHECKING PHONE':'ON A BREAK';wait=4}
 q.plan=action;
 const visit=action==='AT HOME'||action==='SHELTERING'&&(!q.venue||!open17(q.venue.shop))?q.house:action==='WORKING'||action==='SHOPPING'||action==='SHELTERING'?q.venue:null;
 const entry=visit&&visit.index===end&&q.stop===end?visit:null;
 if(q.returning&&dist(q,q.returning)<1.12)q.returning=null;
 if(!entry||entry!==q.approach)q.approach=null;
 if(entry&&!q.returning&&dist(q,entry.gate)<1.12)q.approach=entry;
 let dest=q.returning||(entry?(q.approach?entry.door:entry.gate):stops[q.stop]);
 if(!q.returning&&(!entry||q.approach)&&dist(q,dest)<1.18){
  if(q.stop===end){
   if(entry&&visit19(q,entry,action,wait))return;
   if(entry){q.returning=entry.gate;q.approach=null}
   q.mood=action;q.waitUntil=elapsed+wait+(q.id%6);
   if(q.errand!=null)q.errand=null;
   else{
    q.visits++;q.shopping=action==='SHOPPING';
    q.errand=(end+(q.id%2?1:7)*(1+q.visits%3)+8)%8;
   }
   q.a=angle(q,r);return
  }
  const forward=(end-q.stop+8)%8;
  q.way=forward<4?1:forward>4?-1:q.way;
  q.stop=(q.stop+q.way+8)%8;dest=stops[q.stop]
 }
 const jog=action==='JOGGING';
 let pace=q.speed*(jog?1.86:q.umbrella?1.14:1);
 q.run13=lerp(q.run13||0,jog?1:0,Math.min(1,dt*6));
 q.mood=jog?'JOGGING':'WALKING';
 if(dist(q,p)<65)pace=walk13(q,dest,pace,dt);
 else q.a=angle(q,dest);
 const x=q.x,z=q.z;
 moveEntity(q,Math.sin(q.a)*dt*pace,Math.cos(q.a)*dt*pace);
 let moved=Math.hypot(q.x-x,q.z-z);
 q.step+=moved*4.4;
 q.stuck=moved<dt*.15?(q.stuck||0)+dt:0;
 if(q.stuck>1.7){q.approach=q.returning=null;q.stop=(q.stop-q.way+8)%8;q.way*=-1;q.stuck=0}
}
function chat17(q){
 const place=q.venue?.shop.brand||q.loop.name;
 const [,act]=residentPlan17(q,day);
 if(q.umbrella)return 'I’m waiting out the rain near '+place+'.';
 if(q.shopping)return 'Just picked up a few things at '+place+'.';
 if(act==='WORKING')return 'I work over at '+place+'. My shift starts at '+String(q.shift).padStart(2,'0')+':00.';
 if(act==='JOGGING')return 'One more lap around '+q.loop.name+' before I head home.';
 if(act==='AT HOME')return 'Quiet around here this time of night. I’m heading home.';
 return 'I live here in '+q.loop.name+'. '+(q.venue?'Try '+place+' when you get a chance.':'I’m out for a walk.')
}
function local17(x,z,range){
 let best=null,d=range;
 for(let s of tide17.shopGrid?around20(tide17.shopGrid,x,z,range):tide17.shops){
  if(Math.abs(s.x-x)>d||Math.abs(s.z-z)>d)continue;
  let gap=Math.hypot(s.x-x,s.z-z);if(gap<d||gap===d&&best&&s.lot<best.lot){d=gap;best=s}
 }
 return best
}
function shopPanel17(out,q){
 const ready=open17(q);
 out.innerHTML='<h2>'+q.name+'</h2><p>'+q.description+'</p>'+
  (ready?panelButton('door17','Open door','Walk up to the counter inside'):'<p>Closed · Opens at '+q.opens+':00</p>')+
  panelButton('gps17','Set GPS')+panelButton('exit17','Leave');
 if(ready)$('door17').onclick=()=>{closePanel();enterInterior(q)};
 $('gps17').onclick=()=>navigatePlace(q);$('exit17').onclick=closePanel
}
// Roadside homes and small commercial strips bridge the long drives
// between towns. Only use clear, level stretches outside urban blocks.
function frontage17(){
 let n=0;
 for(const [pts,width,type] of COAST.roads){
  if(type==='runway'||type==='street'||pts.length<12)continue;
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i],[a,b]=pts[i-1],ax=Math.abs(x-a)<Math.abs(z-b);
   if(Math.hypot(x-a,z-b)<60||Math.abs(ax?x-a:z-b)>32)continue;
   const mx=(x+a)/2,mz=(z+b)/2;
   if(mx>-650&&Math.abs(mz)<700||COAST.boroughs.some(t=>Math.abs(t.x-mx)<t.width+150&&Math.abs(t.z-mz)<t.depth+120)||COAST.anchors.some(t=>Math.hypot(t[0]-mx,t[1]-mz)<260))continue;
   const side=n%2?1:-1;
   const X=mx-(ax?side:0)*(width/2+26),Z=mz-(ax?0:side)*(width/2+26);
   const rx=ax?12:36,rz=ax?36:12;
   let safe=true;
   for(let u=-rx;u<=rx;u+=6)for(let v=-rz;v<=rz;v+=6){
    let xx=X+u,zz=Z+v;
    if(!coastLand(xx,zz)||coastRoad(xx,zz,3)||coastIndex.get(cellCode(xx,zz)).blocks.some(q=>Math.abs(xx-q.x)<q.w/2+5&&Math.abs(zz-q.z)<q.d/2+5))safe=false
   }
   if(!safe)continue;
   const name=COAST.boroughs.reduce((a,b)=>dist(a,{x:X,z:Z})<dist(b,{x:X,z:Z})?a:b).name;
   const store=n%5===1;
   for(let j=-1;j<=1;j++){
    const xx=X+(ax?0:22*j),zz=Z+(ax?22*j:0),kind=store&&!j?'store':(n+j)%4?'villa':'duplex';
    const q=parcel17(xx,zz,ax?14:16,ax?16:14,kind==='duplex'?7.1:4.2,kind,side,ax,name);
    cells(xx-34,zz-34,68,68,c=>c.blocks.push(q))
   }
   footLoop17(X,Z,rx-1,rz-1,name,store,false);
   deferSector(X,Z,()=>{
    for(let k of [-1,1]){
     surface(X-rx,Z+k*(rz-1)-1,rx*2,2,.054,'#b7b4aa');
     surface(X+k*(rx-1)-1,Z-rz,2,rz*2,.055,'#b7b4aa')
    }
    const u=X+(ax?side*9:-2),v=Z+(ax?-2:side*9);
    surface(u-(ax&&side<0?23:0),v-(!ax&&side<0?23:0),ax?23:4,ax?4:23,.038,'#9a9995')
   });
   n++
  }
 }
}
