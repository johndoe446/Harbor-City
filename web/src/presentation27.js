'use strict';
// Instrument coordinates use screen-right X. The view model looks along +Z.
function instruments27(q){
 const speed=q.speed||0;
 return {mph:Math.round(Math.abs(speed)*2.237),rpm:clamp((q.rpm13||850)/7500,0,1),
  fuel:clamp((q.fuel??100)/100,0,1),gear:speed<-.1?'R':Math.abs(speed)<.1?'N':String(Math.max(1,q.gear13||1)),
  angle:clamp(q.steer||0,-1,1)*.98}
}
function drawCockpit(W,H){
 const car=p.car,g=instruments27(car),bike=car.kind==='bike',boat=car.kind==='boat';
 const trim='#172027',matte='#28333a',steel='#849299',mint=lampColor10('#9ff4db'),white=lampColor10('#ffffff'),red=lampColor10('#ff583b');
 const bx=(x,y,z,w,h,d,c)=>box(-x,y-h*.5,z,w,h,d,c);
 const stroke=(x,y,a,b,r,z,c)=>{
  const k=r/Math.max(.00001,Math.hypot(a-x,b-y)),u=(y-b)*k,v=(a-x)*k;
  quad([-x-u,y+v,z],[-a-u,b+v,z],[-a+u,b-v,z],[-x+u,y-v,z],[0,0,-1],c)
 };
 const dial=(x,y,r,t)=>{
  const pt=(a,w)=>[x+r*Math.cos(a)*w,y+r*Math.sin(a)*w];
  for(let i=0;i<=24;i++){
   const a=3.9-i*4.66/24;
   stroke(...pt(a,.99),...pt(a,i%4?.92:.78),.0015,.908,(x<0?i>20:i<4)?red:white)
  }
  stroke(x,y,...pt(3.9-t*4.66,.78),.0024,.904,mint)
 };
 function glyph(c,x,y,s,col){
  const strokes={'0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afegcd','7':'abc','8':'abcdefg','9':'abcdfg','R':'abefgi','N':'fbceh'};
  const pts=[[0,2,1,2],[1,2,1,1],[1,1,1,0],[0,0,1,0],[0,0,0,1],[0,1,0,2],[0,1,1,1],[0,2,1,0],[0,1,1,0]];
  for(const k of strokes[c]||[]){
   const [a,b,d,e]=pts[k.charCodeAt(0)-97];stroke(x+s*a,y+s*b,x+s*d,y+s*e,s*.083,.901,col)
  }
 }
 if(!bike){
  bx(0,-.592,1.18,2.5,.474,.64,boat?'#ae9077':matte);
  bx(0,-.367,1.12,2.5,.055,.56,trim);
  bx(0,-.406,.851,2.5,.012,.016,steel);
  bx(0,-.419,.849,2.5,.006,.014,mint);
  for(const sign of [-1,1]){
   bx(.457*sign,-.487,.826,.238,.111,.051,trim);
   for(let i=-2;i<=2;i++)bx(.457*sign,-.487+i*.017,.798,.208,.006,.018,steel);
   if(!boat)tube([sign*.76,-.32,.76],[sign*1.14,.76,1.08],.048,.035,matte)
  }
  if(!boat){
   bx(0,-.467,2.3,1.93,.075,1.38,car.col);
   for(let k of [-1,1])bx(.64*k,-.422,2.3,.032,.018,1.28,car.col);
   if(weather==='RAIN'||weather==='STORM'){
    const phase=(1-Math.cos(elapsed*(weather==='STORM'?7:4.3)))*.65;
    for(const x of [-.20,.43]){
     const path=t=>[x-t*Math.cos(phase),-.45+t*Math.sin(phase),1.37];
     stroke(...path(0).slice(0,2),...path(.45).slice(0,2),.007,1.37,trim);
     stroke(...path(.22).slice(0,2),...path(.69).slice(0,2),.012,1.365,trim)
    }
   }
  }
 }
 bx(0,-.238,.977,.549,.207,.11,matte);
 bx(0,-.238,.92,.511,.179,.018,'#0e161d');
 dial(-.164,-.236,.069,g.rpm);dial(.164,-.236,.069,g.fuel);
 let speed=String(g.mph);
 for(let i=0;i<speed.length;i++)glyph(speed[i],(i-speed.length*.5)*.043+.006,-.244,.03,white);
 glyph(g.gear,.058,-.248,.017,g.gear==='R'?red:mint);
 const z=.68,y=-.378,r=.166;
 const at=(a,t)=>[Math.cos(a)*t,y+Math.sin(a)*t,z];
 if(!bike){
  for(let i=0;i<32;i++)tube(at(i*TAU/32+g.angle,r),at((i+1)*TAU/32+g.angle,r),.015,.015,i===7||i===8?steel:trim);
  for(let a of [0,PI,1.5*PI])tube(at(a+g.angle,.045),at(a+g.angle,r),.02,.014,matte);
  orb(0,y,z,.077,.056,.034,matte,10);
  bx(0,y,z-.034,.04,.009,.004,steel)
 }else tube([-.3,y,z],[.3,y,z],.017,.017,steel);
 for(let k of [-1,1]){
  const wrist=bike?[k*.257,y,z]:at((k===1?0:PI)+g.angle,r);
  tube([k*.28,-.62,.53],wrist,.055,.037,p.shirt);
  orb(...wrist,.039,.051,.044,p.skin,9);
  for(let n=-1;n<=1;n++)orb(wrist[0]+k*.018,wrist[1]+n*.019,z-.027,.017,.011,.019,p.skin,5)
 }
}

// A local ring surface follows the animated pose. Each row is height, half
// width, forward radius and center offset in character space.
function contour27(q,pt,rows,pigment,n=12){
 const col=color(pigment),c=Math.cos(q.a),s=Math.sin(q.a);
 let last;
 for(let j=0;j<rows.length;j++){
  const [y,w,d,z]=rows[j],lo=rows[Math.max(0,j-1)],hi=rows[Math.min(j+1,rows.length-1)];
  const ring=[];
  for(let i=0;i<n;i++){
   const a=i*TAU/n,x=Math.sin(a),v=Math.cos(a);
   const ny=-((hi[1]-lo[1])*x*x+(hi[2]-lo[2])*v*v+(hi[3]-lo[3])*v)/(hi[0]-lo[0]);
   ring.push([pt(x*w,y,z+v*d),norm([c*x+s*v,ny,c*v-s*x])])
  }
  if(last)for(let i=0;i<n;i++){
   const k=(i+1)%n;
   for(const v of [last[i],ring[i],ring[k],last[i],ring[k],last[k]])vert(v[0],v[1],col)
  }
  last=ring
 }
}
function portrait27(q,pt,skin,wide){
 const seed=Number(q.id)|| (q.name==='Nina Vale'?5:2);
 const jaw=wide*(.92+.025*(seed%5)),t=elapsed+seed*.715;
 contour27(q,pt,[
  [1.374,.039,.036,.047],[1.39,.064*jaw,.069,.038],[1.427,.086*jaw,.094,.025],
  [1.48,.10*wide,.117,.006],[1.516,.112*wide,.121,0],[1.546,.109*wide,.115,-.002],
  [1.577,.11*wide,.125,-.004],[1.619,.108*wide,.121,-.009],[1.66,.069,.082,0],
  [1.68,.015,.023,0]],skin,16);
 const edge=(u,y,z,v,h,d,r,col)=>tube(pt(u,y,z),pt(v,h,d),r,r*.72,col);
 const blink=Math.min(1,Math.abs((t+.4)%(3.78+seed%4*.21)-.31)*12);
 const gaze=Math.sin(t*1.89)*.003;
 const lips=[skin[0]*.73,Math.abs(skin[1])*.55,skin[2]*.62];
 for(let s of [-1,1]){
  const u=s*.043*wide;
  edge(s*.022,1.573,.12,s*.058,1.58,.107,.006,q.hair);
  edge(s*.058,1.58,.107,s*.076,1.572,.087,.005,q.hair);
  edge(s*.024,1.544,.114,s*.064,1.546,.095,.0035,'#50392b');
  if(blink>.1){
   for(const [offset,w,h,d,col] of [[0,.018,.007,.008,'#e1d9ce'],[.007,.007,.007,.006,'#332b27'],[.011,.003,.003,.003,'#faf4da']]){
    const center=pt(u+(offset?gaze:0),1.539+(offset>.01?.002:0),.108+offset);
    orb(...center,w,h*blink,d,col,7)
   }
  }
  edge(0,1.461,.124,s*.029,1.465,.118,.005,lips);
  edge(s*.011,1.495,.143,s*.018,1.491,.125,.006,skin);
  edge(s*.096,1.575,-.069,s*.078,1.516,-.104,.024,q.hair)
 }
 edge(0,1.549,.11,0,1.497,.144,.012,skin);
 orb(...pt(0,1.496,.138),.014,.011,.013,skin,8);
 edge(-.021,1.454,.12,.021,1.454,.12,.0045,lips);
 for(let i=-3;i<=3;i++){
  const u=i*.027;
  edge(u,1.621,.087-Math.abs(i)*.008,u+.015,1.679-.004*i*i,.006,.024,q.hair)
 }
}

// Adapt the existing parklets. Reserve the same footprint in server simulation.
function parklet27(x,z,side,index){
 const wood=index%2?'#945c3d':'#956f46',iron='#304047';
 const trunkX=x+(x>0?-1:1)*1.78;
 const safe=(a,w)=>!tide17.parcels.some(q=>q.core&&Math.abs(q.x-a)<q.w*.5+w&&Math.abs(q.z-z)<q.d*.5+.68);
 if(!safe(x,1.18))return;
 obstacles.push({x,z,w:2.1,d:.59,h:1});
 if(!noGpu20){
  for(const k of [-1,1]){
   box(x+k*.77,.12,z,.084,.41,.52,iron);
   box(x+k*.77,.48,z-side*.24,.07,.61,.056,iron)
  }
  for(let k=0;k<3;k++){
   box(x,.502,z+side*(k-1)*.19,2.12,.074,.17,wood);
   box(x,.692+k*.137,z-side*.24,2.13,.116,.065,wood)
  }
 }
 if(!safe(trunkX,.65)||index%3===0)return;
 obstacles.push({x:trunkX,z,w:1.03,d:1.03,h:.64});
 if(noGpu20)return;
 box(trunkX,.121,z,1.03,.43,1.03,'#a59c8c');
 box(trunkX,.551,z,.95,.05,.95,'#594733');
 const green=['#40663f','#486f52','#63824b','#7c9041'];
 for(let j=0;j<15;j++){
  const angle=j*2.4,u=Math.cos(angle),v=Math.sin(angle);
  tri([trunkX-v*.13,.6,z+u*.13],[trunkX+v*.13,.6,z-u*.13],[trunkX+.54*u,.81+.09*(j%4),z+.54*v],[u,.36,v],green[j%4])
 }
 if(index%2)return;
 const h=3.68+.17*(index%5);
 tube([trunkX,.595,z],[trunkX,h,z],.109,.065,'#78604b');
 for(let i=0;i<5;i++){
  const a=i*2.4+index,u=Math.cos(a),v=Math.sin(a);
  const p=[trunkX+u*.72,h+.27+(i%3)*.41,z+v*.7];
  tube([trunkX,h-.74,z],p,.058,.031,'#665444');
  orb(...p,1.064,.76+i*.04,1.018,green[(i+index)%4],6)
 }
}
function gulls27(){
 if(p.x<170||p.x>356||Math.abs(p.z)>256||day<5||day>20)return;
 for(let j=0;j<9;j++){
  const t=elapsed*(.22+j*.006)+j*2.4,x=286+Math.cos(t)*(16+j),z=56*(j-4)+Math.sin(t)*29;
  if(Math.hypot(x-p.x,z-p.z)>100)continue;
  const y=7+j*.63+Math.sin(t*2),flap=.17+.18*Math.sin(elapsed*7+j)*Math.max(0,Math.cos(t*2));
  for(const s of [-1,1]){
   const pt=(u,v,r)=>[x+u*s*Math.cos(t)-r*Math.sin(t),y+v,z+u*s*Math.sin(t)+r*Math.cos(t)];
   const n=[0,1,0];tri(pt(0,0,.25),pt(.36,flap,.025),pt(0,0,-.16),n,'#e6e5d6');
   tri(pt(.36,flap,.025),pt(.66,flap*1.5-.14,-.23),pt(.21,flap*.6,-.07),n,'#67737c')
  }
 }
}
