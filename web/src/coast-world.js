'use strict';
// Shared physical region, map and routing graph. Coordinates are in metres.
const REGION={x0:-9800,x1:1400,z0:-4900,z1:4900,area:COAST.area};
const coastIndex=new Map(),urbanBlocks=[],bridgeDecks=[],scenery=new Map(),loadedSectors=new Map();
const cellCode=(x,z)=>Math.floor(x/120)*1000+Math.floor(z/120);
function cells(x,z,w,d,put){for(let i=Math.floor(x/120);i<=Math.floor((x+w)/120);i++)for(let j=Math.floor(z/120);j<=Math.floor((z+d)/120);j++){const k=i*1000+j;if(!coastIndex.has(k))coastIndex.set(k,{ground:[],roads:[],blocks:[]});put(coastIndex.get(k))}}
for(let r of COAST.land)cells(...r,c=>c.ground.push(r));
function coastLand(x,z){let list=coastIndex.get(cellCode(x,z))?.ground;if(!list)return false;for(let r of list)if(x>=r[0]&&x<=r[0]+r[2]&&z>=r[1]&&z<=r[1]+r[3])return true;return false}
function coastRoad(x,z,gap=0){let list=coastIndex.get(cellCode(x,z))?.roads;if(!list)return false;for(let a of list){let dx=x-a.x,dz=z-a.z,u=dx*a.s+dz*a.c;if(u>=-gap-a.w*.48&&u<=a.l+gap+a.w*.48&&Math.abs(dx*a.c-dz*a.s)<=gap+a.w*.5)return true}return false}
function regionSurface(x,z){return coastLand(x,z)||coastRoad(x,z)}
function deferSector(x,z,draw){
 if(typeof simulationOnly!=="undefined"&&simulationOnly)return;
 const i=Math.floor(x/160),j=Math.floor(z/160),key=i*1000+j;
 if(!scenery.has(key))scenery.set(key,{x:i*160+80,z:j*160+80,draw:[],key});
 scenery.get(key).draw.push(draw);
}
function bakeSector(q){
 if(q.buffer)return;
 const old=vertices;vertices=[];for(const draw of q.draw)draw();
 q.buffer=gl.createBuffer();q.count=vertices.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,q.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);vertices=old;loadedSectors.set(q.key,q)
}
// Always build visible sectors first. Use a forward-biased prefetch ring to
// spread GPU uploads over the drive. A larger eviction ring prevents thrashing.
let stream11=null;
function streamCoast(x,z,range){
 const velocity=p.car?.speed||0,angle=p.car?.a??camYaw;
 let dx=Math.sin(angle)*velocity,dz=Math.cos(angle)*velocity;
 let core=range+177,edge=core+172,cut=edge+190;
 if(!stream11||stream11.range!==range||Math.hypot(x-stream11.x,z-stream11.z)>13||Math.abs(dx-stream11.dx)+Math.abs(dz-stream11.dz)>16){
  let a=Math.floor(x/160),b=Math.floor(z/160),n=Math.ceil(edge/160)+1,queue=[];
  for(let [key,q] of loadedSectors)if((q.x-x)**2+(q.z-z)**2>cut*cut){
   gl.deleteBuffer(q.buffer);q.buffer=null;loadedSectors.delete(key)
  }
  for(let i=a-n;i<=a+n;i++)for(let j=b-n;j<=b+n;j++){
   let q=scenery.get(i*1000+j);if(!q||q.buffer)continue;
   let u=q.x-x,v=q.z-z,r=Math.hypot(u,v);
   if(r<core)bakeSector(q);
   else if(r<edge)queue.push({q,d:(u-dx*2)**2+(v-dz*2)**2})
  }
  queue.sort((a,b)=>b.d-a.d);stream11={x,z,range,dx,dz,queue}
 }
 const queue=stream11.queue;
 if(queue.length)bakeSector(queue.pop().q)
}
function surface(x,z,w,d,y,col){quad([x,y,z],[x,y,z+d],[x+w,y,z+d],[x+w,y,z],[0,1,0],col)}
function pavement(q){
 let {x,z,s,c,l,w,k,bridge}=q;
 function slab(left,right,start,end,y,col){
  const p=(u,v)=>[x+c*u+s*v,y,z-s*u+c*v];quad(p(left,start),p(left,end),p(right,end),p(right,start),[0,1,0],col)
 }
 let half=w/2,fast=k==='express',run=k==='runway',street=k==='street',level=run?.117:fast?.09:street?.047:.069;
 slab(-half-.7,half+.7,-1,l+1,level-.007,street?'#afafa3':'#989783');
 slab(-half,half,-.69,l+.69,level,run?'#393f43':street?'#53595a':'#41484e');
 for(const side of [-1,1]){
  let u=side*(half-.7);slab(u-.083,u+.083,0,l,level+.004,'#d8d8cd');
  if(fast||run)for(let i=1;i<l;i+=12)slab(u*.5-.085,u*.5+.085,i,Math.min(i+5,l),level+.005,'#d8d8cd');
  if(bridge){let v=l/2;box(x+c*u+s*v,.06,z-s*u+c*v,.23,.62,l+.38,'#98a19b',Math.atan2(s,c))}
 }
 if(fast){slab(-.55,.55,0,l,level+.003,'#777665');for(let i of [-.48,.48])slab(i-.08,i+.08,0,l,level+.005,'#efc368')}
 else if(!street||w>=15)for(let i=1;i<l;i+=12)slab(run?-.6:-.095,run?.6:.095,i,Math.min(i+5,l),level+.005,run?'#efeee0':'#d5b359');
}
function buildCoast(){
 Object.assign(worldBounds,REGION);
 // Only nearby sectors allocate GPU buffers. Subdivide large surfaces for the distance haze.
 for(let [x,z,w,h] of COAST.land)for(let i=0;i<w;i+=78)for(let j=0;j<h;j+=78){
  let xx=x+i,zz=z+j,ww=Math.min(w-i,78),dd=Math.min(h-j,78);
  let shade=Math.sin(xx*.003+zz*.0015)*.033+Math.sin(zz*.008)*.02;
  let green=zz>850?[.34+shade,.456+shade,.338+shade]:[.462+shade,.535+shade,.385+shade];
  deferSector(xx+ww/2,zz+dd/2,()=>surface(xx,zz,ww,dd,.009,green));
 }
 for(let x=-9800;x<1200;x+=160)for(let z=-4900;z<4900;z+=160){
  deferSector(x+80,z+80,()=>surface(x,z,160,160,-.27,'#2a7988'))
 }
 function pave([pts,w,k]){
  connectPath(pts,w,k);
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[xx,zz]=pts[i],dx=xx-x,dz=zz-z,l=Math.hypot(dx,dz);if(!l)continue;
   const q={x,z,s:dx/l,c:dz/l,l,w,k,bridge:false};
   cells(Math.min(x,xx)-68,Math.min(z,zz)-68,Math.abs(dx)+136,Math.abs(dz)+136,c=>c.roads.push(q));
   const n=Math.ceil(l/54);for(let j=0;j<n;j++){
    let a={...q,x:x+dx*j/n,z:z+dz*j/n,l:l/n},mx=a.x+dx/(2*n),mz=a.z+dz/(2*n);
    if((mx<-480||Math.abs(mz)>450)&&(!coastLand(mx,mz)||!coastLand(a.x,a.z)||!coastLand(a.x+dx/n,a.z+dz/n))){
     a.bridge=true;bridgeDecks.push([mx,mz,w,l/n+3,Math.atan2(dx,dz)])
    }
    deferSector(mx,mz,()=>pavement(a));
   }
  }
 }
 COAST.roads.forEach(pave);blocks17();frontage17();region20(pave);country18();
}
// A* on exact road intersections. A binary heap keeps county-length routes responsive.
function nearestJunction(q){let best=null,d=Infinity;for(let n of roadNodes.values()){let t=(n.x-q.x)**2+(n.z-q.z)**2;if(t<d){d=t;best=n}}return best}
function gpsPath(a,b){
 if(!b)return [];const start=nearestJunction(a),end=nearestJunction(b);if(!start||!end)return [a,b];
 let heap=[],cost=new Map([[start,0]]),prev=new Map();
 function insert(node,g){let cell={node,g,f:g+dist(node,end)},i=heap.length;while(i>0&&heap[(i-1)>>1].f>cell.f){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}heap[i]=cell}
 function pop(){let root=heap[0],last=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(last.f<=heap[j].f)break;heap[i]=heap[j];i=j}heap[i]=last}return root}
 insert(start,0);
 while(heap.length){let {node:n,g}=pop();if(n===end)break;if(cost.get(n)!==g)continue;
  for(let {node:m,d} of n.links){let v=g+d;if(v<(cost.get(m)??Infinity)){prev.set(m,n);cost.set(m,v);insert(m,v)}}
 }
 if(start!==end&&!prev.has(end))return [a,b];
 let path=[b,end];while(path[path.length-1]!==start)path.push(prev.get(path[path.length-1]));path.push(a);return path.reverse()
}

// Append new districts after the original addresses and their random stream.
function region20(pave){
 const extra=[],fields=[],pads=[],beach=[],blocks=[];
 Object.assign(COAST,{extra,fields,pads,beach});
 function add(points,w=13,k='county'){
  const r=[points,w,k];extra.push(r);COAST.roads.push(r);pave(r)
 }
 function ground(x,z,w,d,color,y=.01){
  const r=[x,z,w,d];cells(...r,c=>c.ground.push(r));
  if(y===.01){COAST.land.push(r);if(color==='#daba84')beach.push(r)}
  else pads.push([...r,color]);
  for(let i=0;i<w;i+=128)for(let j=0;j<d;j+=128){
   const a=Math.min(w-i,128),b=Math.min(d-j,128);
   deferSector(x+i+a/2,z+j+b/2,()=>surface(x+i,z+j,a,b,y,color))
  }
 }
 for(const [x,z,w,d] of COAST.land.slice())for(const side of [-1,1]){
  const edge=x+(side>0?w:0);
  if(edge>-1100&&Math.abs(z)<700)continue;
  for(let j=z;j<z+d;j+=12){
   if(coastLand(edge+side*145,j+6))continue;
   const t=j*.007+edge*.002,sand=edge>-1600||j<-3100;
   const size=Math.round(40+23*Math.sin(t)+11*Math.sin(3*t)+5*Math.cos(7*t)+(sand?26:0));
   if(!coastLand(edge+side*(size+12),j+6))ground(edge+Math.min(0,side*size),j,size,12,sand?'#daba84':'#75895d')
  }
 }
 for(let z=-1248;z<-552;z+=12){
  const u=(z+900)/348,span=Math.sqrt(1-u*u);
  const lo=Math.round(235-770*span+70*u+25*Math.cos(u*10)),hi=Math.round(235+925*span+80*u+25*Math.sin(u*8));
  let left=null;
  for(let x=lo;x<=hi+12;x+=12){
   if(x<hi&&!coastLand(x,z+6))left??=x;
   else if(left!==null){ground(left,z,x-left,12,z<-1092?'#daba84':'#96a36e');left=null}
  }
 }
 const W=[-920,30],A=[-866,350],B=[-882,625],C=[-720,876],D=[-800,-525],E=[-898,-225];
 add([W,[-931,215],A,B,C,[-280,920],[200,920],[580,844],[850,620],[920,360],[920,75],[920,-340],[742,-660],[460,-855],[0,-925],[-410,-895],[-765,-755],D,E,W],23,'express');
 add([B,[-896,890],[-1020,1074],[-1020,1320]],16,'avenue');
 add([[-765,-755],[-975,-1040],[-1040,-1250],[-930,-1352],[-930,-1610]],17,'avenue');
 add([[920,-340],[1190,-624],[1050,-990],[710,-1410],[210,-1850],[-360,-1990],[-930,-1868]],14,'scenic');
 add([C,[-550,1120],[-603,1450],[40,1650],[332,1530],[540,1240],[580,844]],14,'scenic');
 add([[-420,30],[-565,30],[-665,104],[-725,278],[-829,353],A],12);
 add([E,[-790,-222],[-680,-159],[-650,-68],[-565,30]],12);
 add([A,[-912,315],[-1120,315],[-1160,214],[-1110,152],[-962,149],W],12);
 add([D,[-884,-410],[-1040,-410],[-1220,-660],[-1600,-790],[-1880,-630],[-2010,-508],[-2180,-314]],15,'avenue');
 add([[-4200,3660],[-4800,3730],[-5020,3560],[-4910,3400],[-4570,3310],[-4620,3160],[-5120,3160],[-5240,3030],[-5110,3050],[-5100,2980]],11,'scenic');
 add([[-5500,30],[-5500,-360],[-5610,-620],[-5980,-950],[-7210,-860],[-7880,-595],[-8150,-870]],12);
 add([[-6960,-1760],[-6960,-2136],[-6700,-2310],[-6390,-2330],[-6040,-2870]],13);
 add([[-3600,2300],[-3600,1880],[-3750,1520],[-4140,1270],[-4380,710],[-4580,370]],14);
 add([[-6420,3160],[-6470,3330],[-6060,3490],[-5610,3510],[-5240,3030]],11,'scenic');
 add([[-1880,-2290],[-1840,-2660],[-2370,-3100],[-3100,-3200],[-3750,-3440]],14);
 add([[0,-925],[0,-760],[204,-760],[408,-760],[612,-760],[742,-660]],15,'avenue');
 add([[0,-925],[0,-1050],[204,-1050],[408,-1050],[612,-1050],[815,-1000],[1050,-990]],15,'avenue');
 add([[-410,-895],[-320,-760],[-112,-760],[0,-760]],13);
 add([[460,-855],[460,-965],[518,-1022],[612,-1050]],12);
 add([[-280,920],[-320,1070],[-550,1120]],14);
 add([[-280,920],[-200,811],[20,810],[200,920]],12);
 function wing(id,x,z,s,t,n,m,w,d,kind='metro'){
  const borough={...COAST.boroughs[id],kind},edges=new Set();
  for(let j=0;j<m;j++)for(let i=0;i<n-Math.floor(j*n/(2*m));i++){
   const u=x+i*s*w,v=z+j*t*d,X=u+s*w,Z=v+t*d,a=Math.min(u,X),b=Math.min(v,Z);
   if(!coastLand(a+w/2,b+d/2)||i+j&&!edges.has(u+','+v))continue;
   let busy=false;
   cells(a-6,b-6,w+12,d+12,c=>{if(c.blocks.some(q=>Math.abs(q.x-a-w/2)<(w+q.w)/2+6&&Math.abs(q.z-b-d/2)<(d+q.d)/2+6))busy=true});
   if(busy)continue;
   for(const [p,q] of [[[u,v],[X,v]],[[X,v],[X,Z]],[[u,v],[u,Z]],[[u,Z],[X,Z]]]){
    const key=p+'/'+q;if(edges.has(key))continue;
    edges.add(key);edges.add(String(p));edges.add(String(q));add([p,q],!j&&p[1]===z&&q[1]===z?12:10,'street')
   }
   blocks.push({x:a,z:b,w,d,i,j,borough})
  }
 }
 for(let t of [1,-1])wing(0,-1220,30,1,t,6,6,93,83);
 wing(0,-1700,374,1,1,7,6,105,81,'garden');
 wing(0,-1700,-314,1,-1,8,6,105,81);
 wing(12,-744,1320,1,1,10,7,99,88);
 wing(12,-744,1320,1,-1,9,5,99,80);
 wing(13,-636,-1610,1,1,10,6,98,90,'lake');
 wing(13,-636,-1610,1,-1,10,6,98,90);
 wing(6,-2130,918,-1,-1,7,6,91,80);
 wing(1,-3012,30,1,1,7,5,101,89,'garden');
 wing(1,-3012,30,1,-1,7,5,101,89);
 wing(1,-4188,30,-1,-1,6,5,103,91,'garden');
 wing(3,-7190,30,1,-1,6,6,104,93,'garden');
 wing(4,-3060,2300,1,1,6,4,101,91,'lake');
 wing(8,-6960,-2136,-1,-1,5,4,95,80,'garden');
 wing(10,-220,2192,1,-1,4,4,96,84,'lake');
 wing(13,0,-760,1,1,8,2,102,83,'lake');
 wing(13,0,-760,1,-1,6,2,102,73);
 wing(13,0,-1050,1,1,7,2,102,73);
 wing(13,0,-1050,1,-1,6,1,102,80,'lake');
 wing(13,0,-760,-1,-1,4,2,112,82,'lake');
 wing(13,0,-1050,-1,1,3,2,112,72,'lake');
 wing(12,200,920,1,1,5,3,98,90);
 wing(12,200,920,-1,1,6,3,98,90);
 COAST.blocks.push(...blocks);blocks17(blocks);
 function shed(x,z,w,d,h,col){
  const o={x,z,w,d,h};obstacles.push(o);cells(x-w/2-8,z-d/2-8,w+16,d+16,c=>c.blocks.push(o));
  pads.push([x-w/2,z-d/2,w,d,col]);
  deferSector(x,z,()=>{
   box(x,.04,z,w,h,d,col);box(x,h,z,w+.6,.38,d+.6,'#c5c9c2');
   for(let i=-w/2+5;i<w/2;i+=10){
    box(x+i,.04,z+d/2,7,h*.74,.24,'#526270');
    box(x+i,h*.76,z+d/2,7.6,.35,1.8,'#e0af56')
   }
  })
 }
 ground(-5290,-3850,1070,210,'#68737b',.035);
 add([[-5280,-3679],[-5280,-3760],[-5050,-3760],[-4760,-3760],[-4450,-3760],[-4230,-3760],[-4230,-3679]],18,'avenue');
 add([[-4760,-3679],[-4760,-3760],[-4760,-3885],[-4450,-3885],[-4450,-3760]],12);
 for(let i=-5270;i<-4240;i+=32){
  deferSector(i,-3679,()=>{for(let side of [-1,1])box(i,.13,-3679+side*21,.33,.21,.33,lampColor10('#92c8ff'))})
 }
 for(const x of [-5180,-5080,-4980,-4600,-4330])shed(x,-3818,72,46,14,'#889699');
 shed(-4880,-3810,112,38,11,'#7897a1');
 deferSector(-4820,-3850,()=>{box(-4820,0,-3850,8,36,8,'#dfdcca');box(-4820,36,-3850,16,6,16,'#385266');box(-4820,42,-3850,17,1,17,'#c4bda7')});
 ground(-3000,-3940,520,510,'#66757a',.035);
 add([[-3100,-3200],[-2730,-3430],[-2730,-3570],[-2730,-3770],[-2730,-3890]],17,'avenue');
 for(const x of [-2940,-2530]){
  add([[-2730,-3570],[x,-3570],[x,-3890],[-2730,-3890]],12);
  ground(x-35,-4180,70,240,'#828f91',.035);add([[x,-3890],[x,-4150]],13);
  for(let m of [-4080,-3990])deferSector(x,m,()=>{
   for(let a of [-1,1])box(x+a*18,.04,m,4,41,5,'#cb6739');
   box(x,49,m,.7,.65,.7,lampColor10('#ff5241'));box(x,40,m,42,5,5,'#eb9852');box(x,45,m-23,5,4,76,'#f29a49');
   box(x,34,m-50,.42,11,.42,'#364552');box(x,32,m-50,6,2,3,'#ffbe76')
  })
 }
 for(let x of [-2850,-2630]){
  shed(x,-3505,94,58,11,'#a29b85');
  for(let i=0;i<5;i++)for(let j=0;j<6;j++)shed(x-40+i*19,-3820+j*34,14,24,5+(j%3)*3,['#965446','#367580','#b49150'][(i+j)%3])
 }
 for(let x=-8070;x<-3600;x+=162)for(let z=-3310;z<-830;z+=126){
  if((x*13+z*19)%7===0)continue;
  let clear=true;
  for(let i=0;i<=8&&clear;i++)for(let j=0;j<=6;j++){
   let u=x+i*18,v=z+j*18;
   if(!coastLand(u,v)||coastRoad(u,v,15)||coastIndex.get(cellCode(u,v)).blocks.length){clear=false;break}
  }
  if(!clear)continue;
  let color=['#99924f','#9e7747','#708549','#b6a164'][Math.abs(x+z/2)%4];
  fields.push([x,z,144,108,color]);
  cells(x,z,144,108,c=>(c.plots??=[]).push([x,z]));
  deferSector(x+72,z+54,()=>{
   surface(x,z,144,108,.016,color);
   for(let i=0;i<144;i+=6)surface(x+i,z,1.3,108,.022,'#67653c')
  })
 }
 junctions20()
}
// GPS links share the at-grade intersections of the pavement polylines.
function junctions20(){
 const bins=new Map(),lines=[];
 for(const road of roadPaths)for(let i=1;i<road.points.length;i++){
  const a=node(...road.points[i-1]),b=node(...road.points[i]);
  const dx=b.x-a.x,dz=b.z-a.z;
  if(!dx&&!dz)continue;
  const seg={a,b,dx,dz,cuts:[[0,a],[1,b]]},seen=new Set();
  for(let u=Math.floor(Math.min(a.x,b.x)/150);u<=Math.floor(Math.max(a.x,b.x)/150);u++)
   for(let v=Math.floor(Math.min(a.z,b.z)/150);v<=Math.floor(Math.max(a.z,b.z)/150);v++){
    const key=u*1000+v;
    if(!bins.has(key))bins.set(key,[]);
    const list=bins.get(key);
    for(const f of list){
     if(seen.has(f))continue;seen.add(f);
     const det=dx*f.dz-dz*f.dx;if(Math.abs(det)<.00001)continue;
     const X=f.a.x-a.x,Z=f.a.z-a.z,t=(X*f.dz-Z*f.dx)/det,s=(X*dz-Z*dx)/det;
     if(t<0||s<0||t>1||s>1)continue;
     const n=t===0?a:t===1?b:s===0?f.a:s===1?f.b:node(Math.round((a.x+dx*t)*100)/100,Math.round((a.z+dz*t)*100)/100);
     if(t>0&&t<1)seg.cuts.push([t,n]);if(s>0&&s<1)f.cuts.push([s,n])
    }
    list.push(seg)
   }
  lines.push(seg)
 }
 for(const n of roadNodes.values())n.links.length=0;
 for(const {cuts} of lines){
  cuts.sort((a,b)=>a[0]-b[0]);
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1][1],b=cuts[i][1];if(a===b||a.links.some(l=>l.node===b))continue;
   const d=dist(a,b);a.links.push({node:b,d});b.links.push({node:a,d})
  }
 }
}
