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
  if(q.kind!=='bike'&&q.kind!=='boat'&&was<70&&part[zone]>=70&&parts22.length<24){
   const a=q.a+[0,PI,-PI/2,PI/2][zone],m=modelFor(q)||fleet[1],r=zone<2?m.l*.45:m.w*.52;
   parts22.push({x:q.x+Math.sin(a)*r,z:q.z+Math.cos(a)*r,y:.5,vx:Math.sin(a)*severity*.22,vz:Math.cos(a)*severity*.22,vy:Math.min(4,severity*.17),age:0,a:q.a,spin:2.6,w:zone<2?m.w*.8:.22,d:zone<2?.16:.42,col:q.col})
  }
  emit9(q,'spark',Math.min(15,Math.ceil(severity*.65)))
 }
}
function stepDamage22(dt){
 for(let i=parts22.length-1;i>=0;i--){
  const f=parts22[i];f.age+=dt;f.vy-=9.81*dt;f.y+=f.vy*dt;
  if(f.y<.16){f.y=.16;f.vy=Math.max(0,-f.vy*.24);f.vx*=.62;f.vz*=.62;f.spin*=.74}
  if(blocked(f.x+f.vx*dt,f.z+f.vz*dt,.16)){f.vx*=-.3;f.vz*=-.3}
  f.x+=f.vx*dt;f.z+=f.vz*dt;f.a+=f.spin*dt;if(f.age>12)parts22.splice(i,1)
 }
}
function drawDamage22(){for(const f of parts22)if(dist(f,p)<50)box(f.x,f.y,f.z,f.w,.13,f.d,f.col,f.a)}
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
