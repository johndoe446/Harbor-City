'use strict';
// Small, deterministic data records supply the atlas and both driving views.
// Fine meshes are built with the existing 160 m sector stream.
const landscape18=[],nature18=new Map(),highways18=[];
function wild18(x,z,r){
 const bins=coastIndex.get(cellCode(x,z))?.wild;
 if(bins)for(const t of bins)if((x-t.x)**2+(z-t.z)**2<(r+t.hit)**2)return true;
 return false
}
function patch18(x,z,r,kind,seed){
 const q={x,z,r,kind,seed,hit:kind==='hill'?r*.91:kind==='grove'?.38:0};
 const k=cellCode(x,z);if(!nature18.has(k))nature18.set(k,[]);
 nature18.get(k).push(q);landscape18.push(q);
 if(q.hit)cells(x-r-3,z-r-3,2*r+6,2*r+6,c=>(c.wild??=[]).push(q));
 deferSector(x,z,()=>landMesh18(q))
}
function country18(){
 let seed=180422;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 function free(x,z,r){
  if(coastIndex.get(cellCode(x,z))?.plots||!coastLand(x,z)||coastRoad(x,z,r+3)||wild18(x,z,r+1))return false;
  if(x>-710-r&&Math.abs(z)<700+r||Math.abs(x+4750)<640+r&&Math.abs(z+3679)<152+r)return false;
  for(const b of COAST.boroughs)if(Math.abs(b.x-x)<b.width+r+22&&Math.abs(b.z-z)<b.depth+r+22)return false;
  for(const [a,b] of COAST.anchors)if(Math.abs(a-x)<125+r&&Math.abs(b-z)<105+r)return false;
  const c=coastIndex.get(cellCode(x,z));
  if(c.blocks.some(b=>Math.abs(b.x-x)<b.w/2+12+r&&Math.abs(b.z-z)<b.d/2+12+r))return false;
  for(let i=0;i<24;i++){
   const u=x+Math.sin(i*PI/12)*r,v=z+Math.cos(i*PI/12)*r;
   if(!coastLand(u,v)||coastRoad(u,v,2+r*.13)||wild18(u,v,2)||coastIndex.get(cellCode(u,v))?.plots)return false
  }
  return true
 }
 // Follow the actual long roads. Vary terrain according to latitude.
 for(const [points,width] of COAST.intercity){
  const route={points,features:0};highways18.push(route);
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[a,b]=points[j],l=Math.hypot(a-x,b-z);
   if(l<1)continue;
   const nx=(b-z)/l,nz=(x-a)/l;
   // Marine stretches use the actual deck edges for navigation lights.
   if(!coastLand((x+a)*.5,(z+b)*.5)&&Math.abs(z)>470){
    const length=width*.5-.31,dir=Math.atan2(a-x,b-z);
    for(let k of [-1,1]){
     const u=(x+a)/2+nx*k*length,v=(z+b)/2+nz*k*length;
     deferSector(u,v,()=>{
      box(u,-.48,v,.57,1.42,.57,'#939893',dir);
      box(u,.94,v,.19,4.38,.19,'#465969',dir);
      box(u,5.32,v,.44,.42,.44,lampColor10(k<0?'#ff6548':'#85ffd1'),dir);
      box(u-nx*k*.76,5.07,v-nz*k*.76,1.55,.14,.27,'#71868e',dir);
      box(u-nx*k*1.29,4.94,v-nz*k*1.29,.65,.14,.26,lampColor10('#ffddb2'),dir)
     })
    }
    route.features++
   }
   for(let side of [-1,1]){
    const far=side*(80+rand()*28);
    const X=(a+x)/2+nx*far,Z=(b+z)/2+nz*far;
    const radius=30+rand()*26;
    if(free(X,Z,radius)){
     patch18(X,Z,radius,Z<-680&&rand()>.26?'farm':'hill',seed);route.features++
    }
    for(let t=7+rand()*10;t<l;t+=17+rand()*12){
     let off=(width*.5+12+rand()*23)*side;
     const u=x+(a-x)*t/l+nx*off,v=z+(b-z)*t/l+nz*off;
     if(!free(u,v,8))continue;
     patch18(u,v,6+rand()*2,'grove',seed);route.features++
    }
   }
  }
 }
 // Backcountry patches continue beyond the shoulder.
 for(let i=0;i<240;i++){
  const x=-8250+rand()*6680,z=3100+Math.sin(x*.0024)*400+rand()*740,r=68+rand()*90;
  if(free(x,z,r))patch18(x,z,r,'hill',seed)
 }
 for(let i=0;i<9400;i++){
  const x=-9300+rand()*10200,z=-4360+rand()*8730;
  const r=i<2200?28+rand()*25:7;
  if(free(x,z,r))patch18(x,z,r,r<10?'grove':z<-850?'farm':'hill',seed)
 }
}
function landMesh18(q){
 const {x,z,r,kind,seed}=q;
 if(kind==='hill'){
  // Staggered ridgelines and nested, irregular contours.
  const h=r*((r>65?1.38:z>550?.67:.28)+.27*(seed%7)/6);
  const ridge=(i,j)=>{
   const t=i*TAU/11,f=[1,.72,.43,.15,0][j];
   const taper=f*(.95+.05*Math.sin(3*t+seed%80));
   return [x+r*(Math.cos(t)*taper+.18*(1-f)),.014+h*([0,.26,.69,.92,1][j]+(j>0&&j<4?.068*Math.sin(4*t+seed%23):0)),z+r*(Math.sin(t)*taper-.095*(1-f))]
  };
  for(let j=0;j<4;j++)for(let i=0;i<11;i++){
   const a=ridge(i,j),b=ridge(i+1,j),c=ridge(i+1,j+1),d=ridge(i,j+1);
   let t=(i+.5)*TAU/11,normal=norm([Math.cos(t),j===1?.68:1.2,Math.sin(t)]);
   const col=j===1&&(seed+i)%4<2?'#837e6b':j===0?'#708655':j===1?'#61774f':j===2?'#576e4f':'#758b5d';
   quad(a,b,c,d,normal,col)
  }
 }else if(kind==='farm'){
  const a=r*.61;
  surface(x-a,z-a,a*2,a*2,.019,'#8f744e');
  for(let i=-a+1;i<a-1;i+=2.15){
   const stripe=i%3<1?'#bcaa59':'#9c994f';
   if(seed%2)surface(x+i,z-a+.6,1.4,a*2-1.2,.026,stripe);
   else surface(x-a+.6,z+i,a*2-1.2,1.4,.026,stripe)
  }
  for(let i=-1;i<=1;i++)cone(x+i*a*.59,.03,z+a*.66,1.48,1.26,1.69,'#d4af60',8)
 }else{
  const h=6+seed%7;
  if(z>650||seed%4===0)pine(x,z,h);
  else{
   cone(x,.02,z,.36,.19,h*.72,'#634c3d',6);
   cone(x,h*.44,z,1.6,3.25,h*.24,'#335c42',7);
   cone(x,h*.68,z,3.25,1.28,h*.24,'#5c834c',7)
  }
  for(let i=0;i<3;i++){
   const t=seed%19+i*2.16;
   const u=x+Math.cos(t)*4,v=z+Math.sin(t)*4;
   cone(u,0,v,1.8,.74,.88+i*.38,i?'#456f44':'#70844c',6)
  }
 }
}
function drawLand18(g,x,z,range,scale,full=false){
 const bins=full?[landscape18]:[];
 if(!full)for(let i=Math.floor((x-range-64)/120);i<=Math.floor((x+range+64)/120);i++)
 for(let j=Math.floor((z-range-64)/120);j<=Math.floor((z+range+64)/120);j++){
  const a=nature18.get(i*1000+j);if(a)bins.push(a)
 }
 for(const bucket of bins)for(const t of bucket){
  if(Math.abs(t.x-x)>range+t.r||Math.abs(t.z-z)>range+t.r)continue;
  const {kind,r}=t;if(full&&scale<.18&&kind==='grove')continue;
  if(kind==='farm'){
   g.fillStyle='#93825795';g.fillRect(t.x-r*.61,t.z-r*.61,r*1.22,r*1.22)
  }else{
   const hill=kind==='hill';
   g.fillStyle=hill?'#496549':'#193e32';
   g.beginPath();g.arc(t.x,t.z,hill?r:Math.min(10,Math.max(.95/scale,3.8)),0,TAU);g.fill();
   if(hill){g.fillStyle='#637956';g.beginPath();g.arc(t.x+r*.13,t.z-r*.06,.54*r,0,TAU);g.fill()}
  }
 }
}
