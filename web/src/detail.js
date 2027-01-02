'use strict';
// Static cell bounds include the full triangle footprint, even when the
// triangle crosses a cell boundary. A coarse distance test precedes frustum rejection.
function cityCells15(source){
 const map=new Map();
 for(let i=0;i<source.length;i+=27){
  let l=Math.min(source[i],source[i+9],source[i+18]),r=Math.max(source[i],source[i+9],source[i+18]);
  let b=Math.min(source[i+1],source[i+10],source[i+19]),t=Math.max(source[i+1],source[i+10],source[i+19]);
  let f=Math.min(source[i+2],source[i+11],source[i+20]),k=Math.max(source[i+2],source[i+11],source[i+20]);
  const large=Math.max(r-l,k-f)>65;
  const key=large?'world':Math.floor((l+r)/80)*4096+Math.floor((f+k)/80);
  if(!map.has(key))map.set(key,{large,fine:[],data:[],l,r,b,t,f,k});
  let q=map.get(key);
  q.l=Math.min(l,q.l);q.r=Math.max(r,q.r);q.b=Math.min(b,q.b);q.t=Math.max(t,q.t);q.f=Math.min(q.f,f);q.k=Math.max(q.k,k);
  const fine=!large&&b>.42&&Math.max(r-l,t-b,k-f)<1.35;
  const target=fine?q.fine:q.data;
  target.push(i)
 }
 for(const q of map.values()){
  q.x=(q.l+q.r)*.5;q.z=(q.f+q.k)*.5;
  q.radius=Math.hypot(q.r-q.l,q.k-q.f)*.5;
  q.coarse16=q.data.length*3;
  const packed=new Float32Array((q.data.length+q.fine.length)*27);
  let cursor=0;
  for(const list of [q.data,q.fine])for(const base of list)
   for(let offset=0;offset<27;offset++)packed[cursor++]=source[base+offset];
  delete q.fine;
  q.buffer=gl.createBuffer();q.count=cursor/9;
  gl.bindBuffer(gl.ARRAY_BUFFER,q.buffer);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);
  delete q.data
 }
 return map
}
function frustum15(m){
 const planes=[];
 for(let i=0;i<3;i++)for(let s of [-1,1])planes.push([m[3]+s*m[i],m[7]+s*m[i+4],m[11]+s*m[i+8],m[15]+s*m[i+12]]);
 return q=>{
  for(let i=0;i<6;i++){
   let a=planes[i],near=a[0]*(a[0]>0?q.r:q.l)+a[1]*(a[1]>0?q.t:q.b)+a[2]*(a[2]>0?q.k:q.f)+a[3];
   if(near<-.05)return false
  }
  return true
 }
}
// Batch parked meshes without repeating every wheel transformation per frame.
const staticCars15=new WeakMap(),packets15=[];
let staging15=new Float32Array(262144);
function queueCar15(q,police=false){
 if(police||q.owner||q.ai||q.kind==='boat'||q.kind==='bike'){carModel(q,police);return}
 let d=dist(p,q),level=d<17?0:d<(qualityScale<.56?22:37)?1:2;
 let old=staticCars15.get(q),key=[q.x,q.z,q.a,q.col,q.modelId,q.wheel,q.damage,q.grime26||0,level,vehicleLevel,scene?.id||0].join('/');
 if(!old||old.key!==key){
  const original=vertices;vertices=[];carModel(q);old={key,buffer:new Float32Array(vertices)};vertices=original;
  staticCars15.set(q,old)
 }
 packets15.push(old.buffer)
}
let solidCount26=0;
function packFrame15(){
 const length=packets15.reduce((s,m)=>s+m.length,vertices.length);
 if(staging15.length<length)staging15=new Float32Array(2**Math.ceil(Math.log2(length)));
 staging15.set(vertices);let i=vertices.length;
 for(let arr of packets15){staging15.set(arr,i);i+=arr.length}
 packets15.length=0;
 // Partition in-place after merging parked vehicles, animated actors and rooms.
 // A triangle uses material 50 on all three vertices for a contact shadow.
 let end=i;
 for(let j=0;j<end;){
  if(staging15[j+8]!==50){j+=27;continue}
  end-=27;
  for(let n=0;n<27;n++){
   const tmp=staging15[j+n];staging15[j+n]=staging15[end+n];staging15[end+n]=tmp
  }
 }
 solidCount26=end/9;
 return staging15.subarray(0,i)
}
// Distant vehicles retain wheel arches, sloping glass and the model's proportions.
function lowDetailCar(q,police){
 const m=modelFor(q),w=m?m.w:1.92,l=m?m.l:4.6,h=m?m.h:1.5,x=w*.5,z=l*.5,c=Math.cos(q.a),s=Math.sin(q.a);
 const pt=(r,y,f)=>[q.x+r*c+f*s,y,q.z-r*s+f*c];
 const estate=m&&'uvhr'.includes(m.k),rear=estate?-.87:-.66;
 const glass='#294453',paint=q.col;
 box(q.x,.225,q.z,w,h*.41,l,paint,q.a);
 let y=h*.41+.225;
 for(let a of [-1,1]){
  let n=[a*c,0,-a*s];
  quad(pt(a*x*.96,y,z*rear),pt(a*x*.96,y,z*.46),pt(a*x*.77,h,z*.16),pt(a*x*.77,h,z*(rear+.19)),n,glass);
  for(let sign of [-1,1]){
   let k=z*.6*sign,r=h*.217;
   for(let i=0;i<6;i++){
    let u=i*PI/3,v=u+PI/3,wheel=t=>pt(a*(x+.018),r+.076+Math.sin(t)*r,k+Math.cos(t)*r);
    tri(pt(a*(x+.018),r+.076,k),wheel(u),wheel(v),n,'#172025')
   }
  }
  let b=a>0?.46:rear,f=b+(a>0?-.3:.19);
  quad(pt(x*.96,y,z*b),pt(-x*.96,y,z*b),pt(-x*.77,h,z*f),pt(x*.77,h,z*f),[a*s,.39,a*c],glass);
  let u=pt(a*x*.61,y-.18,-z-.032);
  box(...u,.36,.102,.074,lampColor10('#ff3635'),q.a)
 }
 quad(pt(-x*.77,h,z*.16),pt(x*.77,h,z*.16),pt(x*.77,h,z*(rear+.19)),pt(-x*.77,h,z*(rear+.19)),[0,1,0],paint);
 if(police)box(q.x,h+.02,q.z,1.25,.14,.23,q.state==='PATROL'?'#506572':lampColor10('#fe3a34'),q.a)
}
function lowDetailHuman(q){
 if(q.car)return;
 let h=q.height||1,c=Math.cos(q.a),s=Math.sin(q.a),stride=(q.gait||0)*Math.sin(q.step||0)*.24;
 const at=(a,y,v)=>[q.x+a*c+v*s,.12+y*h,q.z-a*s+v*c];
 // Tapered limb bands face the camera at distance.
 const dx=q.x-camPos[0],dz=q.z-camPos[2],k=1/(Math.hypot(dx,dz)||1);
 function band(a,b,w,t,col){
  const pt=(p,r)=>[p[0]+dz*k*r,p[1],p[2]-dx*k*r];
  quad(pt(a,w),pt(a,-w),pt(b,-t),pt(b,t),[-dx*k,.15,-dz*k],col)
 }
 for(let sign of [-1,1]){
  band(at(sign*.105,.76,0),at(sign*.106,.01,sign*stride),.108,.072,q.pants);
  band(at(sign*.179,1.25,0),at(sign*.263,.97,-sign*stride*.55),.079,.066,q.shirt);
  band(at(sign*.263,.97,-sign*stride*.55),at(sign*.26,.71,-sign*stride),.066,.048,q.skin)
 }
 band(at(0,.75,0),at(0,1.26,0),.179,.225,q.shirt);
 band(at(0,1.265,0),at(0,1.55,0),.082,.122,q.skin);
 band(at(0,1.535,0),at(0,1.646,0),.125,.085,q.hair)
}
function palm(x,z,h){
 const bend=Math.sin(x+z)*.41,top=[x+bend,h,z];
 tube([x,.09,z],[x+bend*.3,h*.52,z],.237,.148,'#836454');
 tube([x+bend*.3,h*.52,z],top,.15,.124,'#93745b');
 for(let i=0;i<7;i++){
  const a=i*TAU/7+rn(-.2,.2),s=Math.sin(a),c=Math.cos(a),tone=pick(['#30765e','#548852','#609653']);
  for(let layer=0;layer<2;layer++){
   let A=layer?s*.9+c*.43:s,B=layer?c*.9-s*.43:c,L=layer?1.95:2.97;
   let curve=(t,u)=>[top[0]+A*L*t+B*u,h+Math.sin(3.04*t)*(.86+layer*.29)+t*(layer?.55:-1.21)-Math.abs(u)*.54,z+B*L*t-A*u];
   for(let j=0;j<4;j++){
    let t=j*.25,v=t+.25;
    for(let e of [-1,1]){
     let start=curve(t,0),end=curve(v,0),edge=curve(t+.12,e*(.207+.24*Math.sin(t*PI)));
     const paint=color(e>0?tone:'#386e48'),normal=[e*B*.46,.84,-e*A*.46];
     const emit=(v,w)=>vert(v,normal,[paint[0]+2+Math.round(w*8),paint[1],paint[2]]);
     emit(start,t);emit(edge,t+.12);emit(end,v)
    }
   }
  }
 }
}

// Optional top-down camera for slow WebGL. Reuse the current simulation,
// navigable roads, collision bounds, cooldowns, HUD, missions and controls.
let aerial16=false,auto16=false,slow16=0,slowFrames19=0;
function overhead16(){return aerial16&&!scene&&!interior&&modalMode!=='photo'}
function driveFrame16(){
 const layer=$('road16'),g=layer.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
 const ratio=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1100000/(w*h)));
 const W=Math.max(1,Math.round(w*ratio)),H=Math.max(1,Math.round(h*ratio));
 if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H}
 const car=p.car||{speed:0,a:camYaw},zoom=!p.car?Math.min(W/22,H/26):Math.min(W/38,H/(43+Math.abs(car.speed)*.55)),radius=Math.hypot(W,H)*.75/zoom;
 const night=day<6||day>19,wet=weather==='RAIN'||weather==='STORM';
 g.setTransform(1,0,0,1,0,0);g.fillStyle=night?'#10364c':'#227f90';g.fillRect(0,0,W,H);
 g.translate(W*.5,H*.62);g.rotate(car.a);g.scale(-zoom,-zoom);g.translate(-p.x,-p.z);
 const rect=(x,z,a,b,c)=>{g.fillStyle=c;g.fillRect(x,z,a,b)};
 const disc=(x,z,r,c)=>{g.beginPath();g.arc(x,z,r,0,TAU);g.fillStyle=c;g.fill()};
 const near=q=>Math.abs(q.x-p.x)<radius&&Math.abs(q.z-p.z)<radius;
 const nearby=radius<146?radarTiles17(p.x,p.z):null;
 for(const chunks of [nearby?.land||COAST.land,landRects])for(const [x,z,a,b] of chunks)
  if(x<p.x+radius&&x+a>p.x-radius&&z<p.z+radius&&z+b>p.z-radius)rect(x,z,a,b,night?'#1a363c':'#698776');
 drawLand18(g,p.x,p.z,radius,zoom);
 const segments=new Set();
 for(let i=Math.floor((p.x-radius)/40);i<=Math.floor((p.x+radius)/40);i++)
  for(let j=Math.floor((p.z-radius)/40);j<=Math.floor((p.z+radius)/40);j++)
   for(const seg of roadBins13.get(i*4096+j)||[])segments.add(seg);
 const asphalt=night?'#192033':wet?'#354356':'#414956';
 g.lineCap='butt';
 for(let pass=0;pass<3;pass++)for(const r of segments){
  const width=2*(Math.sqrt(r.r2)-.65);
  g.beginPath();g.moveTo(r.x,r.z);g.lineTo(r.x+r.a,r.z+r.b);
  g.strokeStyle=pass===0?(night?'#596374':'#c0b4a1'):pass===1?asphalt:'#f2c777';
  g.lineWidth=pass===0?width+3:pass===1?width:.12;
  g.setLineDash(pass===2?[2.6,3]:[]);g.stroke();
 }
 g.setLineDash([]);
 const interiorLot=indoor18();for(const q of nearby?.walls||obstacles){
  if(Math.abs(q.x-p.x)>radius+q.w/2||Math.abs(q.z-p.z)>radius+q.d/2)continue;
  let x=q.x-q.w/2,z=q.z-q.d/2;
  if(q.width18){
   const entry=coords18(q,0,-.66);
   if(q.slide||q===interiorLot){floorPlan19(q,rect,disc);continue}
   disc(entry.x,entry.z,.57,'#102932');disc(entry.x,entry.z,.36,q.shop&&!open17(q.shop)?'#f97b57':'#77f0bf')
  }
  rect(x-1.6,z-.78,q.w,q.d,'#10152366');rect(x,z,q.w,q.d,night?'#354560':'#af9d8e');
  rect(x+.22,z+.22,q.w-.44,q.d-.44,night?'#273047':'#7d8183');
  if(q.style==='villa'||q.style==='duplex'){
   const clay=q.seed%2;
   rect(x,z,q.w,q.d,night?'#3c3942':clay?'#af6e52':'#526673');
   rect(x,z,q.w,q.d/2,night?'#272734':clay?'#915444':'#3a505a');
   rect(x,q.z-.12,q.w,.24,night?'#524554':'#cab49f');
   if(q.seed%3===1)rect(x+2,z+2,.8,.9,'#654944');
   continue
  }
  if(q.shop){
   let c=open17(q.shop)?q.shop.tint:'#605e61';
   if(q.axis)rect(q.x+q.side*(q.w/2+.5)-.62,z+1,1.24,q.d-2,c);
   else rect(x+1,q.z+q.side*(q.d/2+.5)-.62,q.w-2,1.24,c)
  }
  if(q.w>6&&q.d>6){
   rect(x+1,z+1,3,2,'#4d5260');rect(x+1.14,z+1.14,2.72,1.72,'#959e9e');
   for(let j=0;j<2;j++)disc(x+1.9+j*1.14,z+2,.49,'#474e54');
   for(let i=1;i<q.w-1;i+=2.5)rect(x+i,z-.07,1.2,.14,night?'#ffcb81':'#dbd7ca');
  }
 }
 for(const q of cones13)if(near(q)){disc(q.x,q.z,.22,'#fb6937');disc(q.x,q.z,.1,'white')}
 for(const h of people)if(near(h)&&!h.car){
  person19(h,g,disc,rect)
 }
 for(const k of [cars,cops])for(const q of k){
  if(!near(q))continue;
  let m=modelFor(q),l=m?.l||4.6,w=m?.w||1.95;
  g.save();g.translate(q.x,q.z);g.rotate(-q.a);g.scale(w,l);
  let paint=typeof q.col==='string'?q.col:'#58718a';
  if(k===cops)paint='#f3efe6';
  rect(-.54,-.53,1.12,1.03,'#0b132587');
  rect(-.49,-.45,.98,.9,paint);rect(-.42,-.5,.84,1,paint);
  rect(-.44,-.32,.88,.58,'#172639');rect(-.38,.12,.76,.085,'#607991');rect(-.36,-.2,.72,.31,paint);
  rect(-.33,.08,.66,.024,'#ffffff66');
  for(const side of [-.47,.27]){
   rect(side,.413,.2,.04,'#fff6c3');rect(side,-.46,.2,.05,q.braking13?'#ff4b30':'#bb2a25')
  }
  if(k===cops){rect(-.36,0,.36,.06,'#f54a62');rect(0,0,.36,.06,'#48b7ff')}
  g.restore()
 }
 for(const q of chars)if(near(q))person19(q,g,disc,rect,q===p);
 for(const s of shots)if(near(s))disc(s.x,s.z,.13,'#fff9a3');
 for(let i=0;i<postcards.length;i++)if(!online19&&!collection.has(i)&&near(postcards[i]))disc(postcards[i].x,postcards[i].z,.23,'#ffd95a');
 const t=goal();
 if(t&&near(t)){g.beginPath();g.arc(t.x,t.z,(p.car?2.1:.85)+.12*Math.sin(elapsed*4),0,TAU);g.strokeStyle='#ffcb6e';g.lineWidth=.22;g.stroke()}
 if(night||wet){g.setTransform(1,0,0,1,0,0);rect(0,0,W,H,night?'#0d17304a':'#26364d20')}
}

// Cutaway map shares dimensions, door travel and collision with the 3D room.
function floorPlan19(q,rect,disc){
 const a=q.width18/2,d=q.depth18;
 const tile=(u,v,w,h,c)=>{
  const p=coords18(q,u,v),W=q.axis?h:w,H=q.axis?w:h;
  rect(p.x-W/2,p.z-H/2,W,H,c)
 };
 tile(0,d/2,a*2,d,'#e6d6b7');
 for(let i=1;i<d;i++)tile(0,i,2*a,.028,'#a99974');
 for(const k of [-1,1]){
  tile(k*(a-.08),d/2,.2,d,'#453f4a');
  tile(k*(a+1.12)/2,.05,a-1.12,.22,'#453f4a');
  tile(k*(.55+1.12*q.slide),-.13,1.11,.18,'#148d86')
 }
 tile(0,d-.07,2*a,.18,'#453f4a');
 for(const f of room18(q).blocks){
  tile(f.u+.08,f.v+.11,f.w*2,f.d*2,'#41353540');
  tile(f.u,f.v,f.w*2,f.d*2,'#584553');
  tile(f.u,f.v,Math.max(.08,f.w*2-.12),Math.max(.08,f.d*2-.12),f.w>1.1?'#368085':'#b5845a')
 }
 if(q.shop){
  for(let i=0;i<3;i++)tile((i-1)*1.85,d*.63,1.45,.86,tones19[i]);
  const clerk=coords18(q,0,d*.63+1.13);disc(clerk.x,clerk.z,.31,'#263b3e')
 }
}
function person19(q,g,disc,rect,hero=false){
 if(q.car)return;
 g.save();g.translate(q.x,q.z);g.rotate(-q.a);
 const stride=Math.sin(q.step||0)*.21*(q.gait||0);
 disc(.08,-.14,.43,'#10162379');
 for(const k of [-1,1]){
  rect(k*.14-.07,k*stride-.14,.14,.27,'#242c39');
  disc(k*.28,-k*stride,.095,q.skin)
 }
 disc(0,0,.31,q.shirt);disc(0,.08,.19,q.hair);
 if(q.umbrella)disc(0,0,.62,q.shirt);
 if(hero){
  g.lineWidth=.09;g.strokeStyle='#fff';g.beginPath();g.arc(0,0,.52,0,TAU);g.stroke();
  g.beginPath();g.moveTo(-.24,.6);g.lineTo(0,1.02);g.lineTo(.24,.6);g.fillStyle='white';g.fill()
 }
 g.restore()
}
// Readable raised 3-by-5 storefront signs, built on demand and cached.
// Letter strokes are quads in world space, so buildings occlude them.
const type19={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',7:'71122','&':'25253'};
const signs19=new Map();
function signage19(q){
 if(signs19.has(q))return signs19.get(q);
 const old=vertices;vertices=[];
 const name=q.shop.brand.toUpperCase(),h=Math.min(.115,q.width18*.7/(4*name.length));
 const sign=q.axis?-q.side:q.side;
 const loc=(u,v,z)=>{const a=coords18(q,sign*u,z);return [a.x,v,a.z]};
 const norm=q.axis?[q.side,0,0]:[0,0,q.side];
 function face(u,y,w,b,z,c){
  quad(loc(u,y,z),loc(u+w,y,z),loc(u+w,y+b,z),loc(u,y+b,z),norm,c)
 }
 const width=h*(name.length*4-1);
 face(-width/2-.36,2.68,width+.72,.89,-1.52,'#132933');
 face(-width/2-.36,3.54,width+.72,.05,-1.53,lampColor10(q.shop.tint));
 const light=lampColor10('#fff3ca');
 for(let i=0;i<name.length;i++){
  const glyph=type19[name[i]];if(!glyph)continue;
  for(let y=0;y<5;y++)for(let x=0;x<3;x++){
   if(!(glyph[y]&(4>>x)))continue;
   const start=x;while(x<2&&(glyph[y]&(4>>(x+1))))x++;
   face((i*4+start)*h-width/2,3.13+(1.5-y)*h,h*(x-start+1),h*1.005,-1.55,light)
  }
 }
 if(signs19.size>=24)signs19.delete(signs19.keys().next().value);
 signs19.set(q,new Float32Array(vertices));vertices=old;return signs19.get(q)
}
