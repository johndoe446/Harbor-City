'use strict';
// Four body regions: nose, tail, left, right. Condition is stored independently
// from the visual mesh cache. Only authoritative simulation writes damage.
const cleanDamage22=[0,0,0,0];
function zones22(q){
 if(Array.isArray(q.crush22)&&q.crush22.length===4)return q.crush22;
 return cleanDamage22
}
function restoreDamage22(q,src){
 q.damage=clamp(Number.isFinite(src?.damage)?src.damage:0,0,100);
 q.crush22=Array.from({length:4},(_,i)=>clamp(Number.isFinite(src?.crush22?.[i])?src.crush22[i]:0,0,100));
}
function healDamage22(q,amount=100){
 const old=q.damage||0;
 q.damage=Math.max(0,old-amount);
 q.crush22=zones22(q).map(v=>old>0?v*q.damage/old:0)
}
function zone22(q,dx,dz){
 const s=Math.sin(q.a),c=Math.cos(q.a),u=dx*c-dz*s,v=dx*s+dz*c;
 const [w,l]=dims(q);
 return Math.abs(v)/l>=Math.abs(u)/w?(v>=0?0:1):(u<0?2:3)
}
const parts22=[];
function damage22(q,zone,severity){
 const part=zones22(q).slice(),was=part[zone],delta=Math.min(65,Math.max(0,severity-2.2)**1.35*.63);
 if(delta<=0)return;
 part[zone]=clamp(was+delta*1.6,0,100);q.crush22=part;
 q.damage=clamp((q.damage||0)+delta,0,100);
 if(dist(q,p)<50&&!noGpu20){
  if(was<70&&part[zone]>=70)fracture27(q,zone,severity);
  if(q.kind!=='bike'&&q.kind!=='boat'&&was<70&&part[zone]>=70&&parts22.length<24){
   const a=q.a+[0,PI,-PI/2,PI/2][zone],m=modelFor(q)||fleet[1],r=zone<2?m.l*.45:m.w*.52;
   parts22.push({x:q.x+Math.sin(a)*r,z:q.z+Math.cos(a)*r,y:.5,vx:Math.sin(a)*severity*.22,vz:Math.cos(a)*severity*.22,vy:Math.min(4,severity*.17),age:0,a:q.a,spin:2.6,w:zone<2?m.w*.8:.22,d:zone<2?.16:.42,col:q.col})
  }
  emit9(q,'spark',Math.min(15,Math.ceil(severity*.65)))
 }
}
function stepDamage22(dt){debris27(dt);
 for(let i=parts22.length-1;i>=0;i--){
  const f=parts22[i];f.age+=dt;f.vy-=9.81*dt;f.y+=f.vy*dt;
  if(f.y<.16){f.y=.16;f.vy=Math.max(0,-f.vy*.24);f.vx*=.62;f.vz*=.62;f.spin*=.74}
  if(blocked(f.x+f.vx*dt,f.z+f.vz*dt,.16)){f.vx*=-.3;f.vz*=-.3}
  f.x+=f.vx*dt;f.z+=f.vz*dt;f.a+=f.spin*dt;if(f.age>12)parts22.splice(i,1)
 }
}
function drawDamage22(){drawShards27();for(const f of parts22)if(dist(f,p)<50)box(f.x,f.y,f.z,f.w,.13,f.d,f.col,f.a)}
// Permanent deformation of all affected body triangles, with a smooth regional
// falloff and a folded metal profile. Wheels keep their centers and animation.
function deform22(data,m,levels){
 if(!levels.some(Boolean)||m.kind==='boat'||m.kind==='bike')return;
 const w=m.w*.5,l=m.l*.5;
 let wi=0,wh=data.wheels[0];
 for(let i=0;i<data.length;i+=27){
  while(wh&&i>=wh.end)wh=data.wheels[++wi];
  if(wh&&i>=wh.start)continue;
  for(let k=i;k<i+27;k+=9){
   const x=data[k],y=data[k+1],z=data[k+2],u=x/w,v=z/l;
   const f=levels[0]/100*Math.max(0,(v-.30)/.70)**2;
   const b=levels[1]/100*Math.max(0,(-v-.30)/.70)**2;
   const a=levels[2]/100*Math.max(0,(-u-.35)/.65)**2;
   const c=levels[3]/100*Math.max(0,(u-.35)/.65)**2;
   const dent=Math.min(1,f+b+a+c);
   data[k]=x+w*.42*(a-c)+.07*(f-b)*Math.sin(y*13+z*7);
   data[k+1]=y+Math.min(.28,(f+b)*.21)*Math.sin(x*8+y*3)-.15*(a+c)*Math.max(0,1-Math.abs(v));
   data[k+2]=z+l*.34*(b-f)+.08*(a-c)*Math.sin(z*7+y*8);
   if(data[k+6]<0&&dent>.13){const fade=1-.38*dent;data[k+6]*=fade;data[k+7]*=fade;data[k+8]*=fade}
  }
  const A=[data[i+9]-data[i],data[i+10]-data[i+1],data[i+11]-data[i+2]],B=[data[i+18]-data[i],data[i+19]-data[i+1],data[i+20]-data[i+2]],n=cross(A,B);
  const len=Math.hypot(...n);if(len>1e-7){const sign=dot(n,[data[i+3],data[i+4],data[i+5]])<0?-1:1;for(let k=i;k<i+27;k+=9)for(let j=0;j<3;j++)data[k+3+j]=n[j]*sign/len}
 }
}
function roadsideDamage22(){
 if(!p.car||Math.abs(p.car.speed)>1)return notify('Stop in your vehicle first');
 if(p.car.damage<60)return roadsideAssistance();
 spend(45,()=>{healDamage22(p.car,45);p.car.fuel=Math.max(p.car.fuel,15);notify('Temporary mechanical repair · visit a garage')})
}

// Voronoi cells clipped in panel UV space. One layout for both the
// persistent broken edges and the short-lived airborne glass.
const shards27=[];
function cells27(count){
 let state=721,r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const sites=Array.from({length:count},()=>[r(),r()]);
 return sites.map(site=>{
  let poly=[[0,0],[1,0],[1,1],[0,1]];
  for(const b of sites)if(b!==site){
   const [x,y]=site,dx=b[0]-x,dy=b[1]-y;
   const side=([u,v])=>(u-x-dx*.5)*dx+(v-y-dy*.5)*dy;
   let out=[];
   for(let i=0;i<poly.length;i++){
    const a=poly[i],z=poly[(i+1)%poly.length],f=side(a),g=side(z);
    if(f<=0)out.push(a);
    if((f>0)!==(g>0))out.push([a[0]+(z[0]-a[0])*f/(f-g),a[1]+(z[1]-a[1])*f/(f-g)])
   }
   poly=out
  }
  return poly
 })
}
const glazing27=cells27(45);
function panes27(m,s){
 const {k,h}=m,X=m.w/2,Z=m.l/2;
 const long='uvrh'.includes(k),sport='gcf'.includes(k),pick=k==='t',low=k==='g',tall='tuv'.includes(k);
 const belt=h*(tall?.59:low?.65:.615);
 const back=pick?-.23:long?-.916:low?-.73:-.65-m.roof*.1,A=back+(long?.084:pick?.036:low?.47:.19)+m.roof*.064,B=(k==='v'?.56:low?.072:k==='m'?.026:.16)+m.nose*.105,wind=B+(low?.44:k==='v'?.19:sport?.305:.245);
 const a=[s*X*.884,belt+.03,back*Z],e=[s*X*.733,h-.037,A*Z],f=[s*X*.738,h-.04,B*Z],d=[s*X*.871,belt+.024,wind*Z];
 return [[f,d,[0,belt+.044,wind*Z],[0,h,B*Z]],[a,e,[0,h,A*Z],[0,belt+.051,back*Z]],[a,e,f,d]]
}
function panePoint27([a,b,c,d],[u,v]){
 return a.map((x,i)=>lerp(lerp(x,b[i],u),lerp(d[i],c[i],u),v))
}
const rim27=poly=>poly.some(([u,v])=>(u===0||u===1)&&(v===0||v===1));
function window27(corners,level,fine,normal,panel,glass){
 if(level<50)return panel(...corners,glass,normal);
 if(!fine)return;
 for(const poly of glazing27){
  if(level>=70&&!rim27(poly))continue;
  const pts=poly.map(uv=>panePoint27(corners,uv));
  for(let i=2;i<pts.length;i++)tri(pts[0],pts[i-1],pts[i],normal,glass);
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length];
   if(a[1]<b[1])continue;
   const offset=x=>x.map((v,j)=>v+normal[j]*.004);
   tri(offset(a),offset(b),offset(a.map((v,j)=>lerp(v,pts[(i+2)%pts.length][j],.056))),normal,'#bed7da')
  }
 }
}
function fracture27(q,zone,severity){
 const m=modelFor(q),s=Math.sin(q.a),c=Math.cos(q.a);
 if(!m||q.kind==='bike'||q.kind==='boat')return;
 for(const side of zone<2?[-1,1]:[zone===2?-1:1]){
  const pane=panes27(m,side)[Math.min(zone,2)];
  for(const poly of glazing27){
   if(rim27(poly)||shards27.length>=96)continue;
   const pts=poly.map(uv=>panePoint27(pane,uv));
   const avg=i=>pts.reduce((v,a)=>v+a[i],0)/pts.length;
   const X=avg(0),Y=avg(1),Z=avg(2),v=Math.min(4,severity*.12);
   const scatter=.46+.5*Math.sin(19*Y+7*Z+3*X);
   const dx=side*(zone<2?.45:1)*v*(.68+scatter),dz=(zone===0?v:zone===1?-v:Z)*(.83+scatter);
   shards27.push({x:q.x+c*X+s*Z,y:Y,z:q.z-s*X+c*Z,vx:dx*c+dz*s,vy:.31+Y*scatter,vz:dz*c-dx*s,age:0,a:q.a,spin:11*X+9*Z+7*scatter,
    pts:pts.map(([x,y,z])=>[x-X,y-Y,z-Z]),radius:Math.max(...pts.map(([x,y,z])=>Math.hypot(x-X,y-Y,z-Z)))})
  }
 }
}
function debris27(dt){
 for(let i=shards27.length-1;i>=0;i--){
  const q=shards27[i];q.age+=dt;
  if(q.age>2.6){shards27.splice(i,1);continue}
  if(q.settled)continue;
  q.vy-=9.81*dt;q.a+=q.spin*dt;
  const hit=sweep27(q,dt,q.radius,.31,true);
  if(hit)q.spin*=.68;
  if(hit===2&&q.vy<.52){q.settled=true;q.surface=q.y-q.radius+.008}

 }
}
function drawShards27(){
 for(const q of shards27){
  const s=Math.sin(q.a),c=Math.cos(q.a),t=q.age*q.spin,u=Math.sin(t),v=Math.cos(t);
  if(q.settled){
   const plane=q.pts.map(([x,y,z])=>[q.x+x*c+(z+y)*s,q.surface+.003*Math.sin(q.x),q.z+(z+y)*c-x*s]);
   for(let i=2;i<plane.length;i++)tri(plane[0],plane[i-1],plane[i],[0,1,0],'#97b6bc');
   continue
  }
  const pts=q.pts.map(([x,y,z])=>[q.x+x*c+z*s,q.y+y*v-(z*c-x*s)*u,q.z+(z*c-x*s)*v+y*u]);
  const delta=p=>p.map((n,i)=>n-pts[0][i]),n=norm(cross(delta(pts[1]),delta(pts[2])));
  for(let i=2;i<pts.length;i++)tri(pts[0],pts[i-1],pts[i],n,n[1]>.25?'#dcf8fa':'#658594')
 }
}
