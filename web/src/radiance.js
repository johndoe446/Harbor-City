'use strict';
// Local height field + diffuse irradiance cache. 3 m cells, 8 horizontal rays
// per probe. Bake view factors and diffuse wall tint, relight every frame.
const probes12={x:Infinity,z:Infinity,side:96,step:3};
function bakeProbes12(x,z,blocks){
 const {side:N,step:S}=probes12,area=N*N,building=new Uint8Array(area*4),bounce=new Uint8Array(area*4);
 const ox=x-N*S/2,oz=z-N*S/2;
 for(let q of blocks){
  if(!q.h||Math.abs(q.x-x)>N*S/2+q.w/2||Math.abs(q.z-z)>N*S/2+q.d/2)continue;
  let c=q.col?color(q.col):color(['#a6b3b3','#d3bca5','#d8d6c8','#9faaa5','#bfab99','#93a6ad'][q.tint]||'#839294');
  let a=Math.max(0,Math.round((q.x-q.w/2-ox)/S)),b=Math.min(N,Math.round((q.x+q.w/2-ox)/S));
  let d=Math.max(0,Math.round((q.z-q.d/2-oz)/S)),e=Math.min(N,Math.round((q.z+q.d/2-oz)/S));
  for(let j=d;j<e;j++)for(let i=a;i<b;i++){
   let k=(j*N+i)*4;
   if(q.h*2<=building[k+3])continue;
   building[k]=255*c[0];building[k+1]=255*c[1];building[k+2]=255*c[2];building[k+3]=Math.min(255,q.h*2)
  }
 }
 const rays=[1,-1,N,-N,N-1,N+1,-N+1,-N-1];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const p=(i+j*N)*4;
  let r=0,g=0,b=0,total=0;
  if(i>10&&i<N-11&&j>10&&j<N-11)for(let axis=0;axis<8;axis++){
   let step=rays[axis]*4;
   for(let t=1;t<=10;t++){
    let k=p+t*step,h=building[k+3]*.5;
    if(!h)continue;
    let a=h*h/(h*h+t*t*(axis>3?18:9));
    total+=a;r+=a*building[k];g+=a*building[k+1];b+=a*building[k+2];break
   }
  }
  bounce[p]=r/8;bounce[p+1]=g/8;bounce[p+2]=b/8;bounce[p+3]=255*(1-total/8)
 }
 return {building,bounce}
}
function probesFor12(cam){
 let q=probes12,N=q.side;
 if(Math.abs(cam[0]-q.x)>36||Math.abs(cam[2]-q.z)>36){
  q.x=Math.round(cam[0]/48)*48;q.z=Math.round(cam[2]/48)*48;
  const field=bakeProbes12(q.x,q.z,obstacles);
  for(let [key,unit] of [['bounce',5],['building',6]]){
   if(!q[key])q[key]=texture9(unit,N,N,field[key]);
   else{
    gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,q[key]);
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,field[key])
   }
  }
  gl.activeTexture(gl.TEXTURE0)
 }
 return q
}
function bindField12(u){
 const q=probes12;
 gl.uniform1i(u.sunField16,7);gl.uniform3f(u.sunPatch16,rays16.ox,rays16.oz,rays16.weight);
 gl.uniform2f(u.center12,q.x,q.z);gl.uniform1i(u.bounce12,5);gl.uniform1i(u.blocks12,6)
}
const field12=`
uniform vec2 center12;
uniform sampler2D sunField16;
uniform vec3 sunPatch16;
float roadShade16(vec3 point){
 vec2 offset=point.xz-sunPatch16.xy;
 float fade=1.-smoothstep(60.,93.,max(abs(offset.x),abs(offset.y)));
 float onGround=smoothstep(-.16,.02,point.y)*(1.-smoothstep(.28,.82,point.y));
 return texture2D(sunField16,offset/192.+.5).r*fade*onGround*sunPatch16.z;
}
uniform sampler2D bounce12,blocks12;
vec4 indirect12(vec3 wp,vec3 n){
 vec2 uv=(wp.xz-center12+n.xz*2.6)/288.;
 float w=(1.-smoothstep(.225,.364,max(abs(uv.x),abs(uv.y))))*(1.-smoothstep(1.,33.,wp.y));
 vec4 hit=texture2D(bounce12,uv+.5);
 return mix(vec4(0.,0.,0.,1.),hit,w);
}
// A short reflection ray against the local roof field. The sky is the fallback
// above roof height, in open terrain and outside the resident grid.
vec3 reflected12(vec3 wp,vec3 ray,vec3 sky,float dusk){
 vec3 col=sky;
 for(int j=1;j<=7;j++){
  float t=float(j);vec3 v=wp+ray*(t*t*1.35);
  vec2 uv=(v.xz-center12)/288.+.5;
  if(v.y<.05||max(abs(uv.x-.5),abs(uv.y-.5))>.485)break;
  vec4 block=texture2D(blocks12,uv);
  if(block.a*127.5>v.y){
   float pane=step(.47,fract(v.y*.302))*step(.28,fract((v.x+v.z)*.29));
   col=block.rgb*mix(.72,.23,dusk)*(1.-.5*pane)+pane*dusk*vec3(.67,.44,.26);break;
  }
 }
 return col;
}`;
// Cook-Torrance specular, GGX distribution, Smith visibility and Schlick Fresnel.
const pbr12=`
${field12}
uniform vec3 key10,fill10;
vec3 fresnel12(vec3 f0,float ct){float t=1.-clamp(ct,0.,1.);return f0+(1.-f0)*t*t*t*t*t;}
vec3 direct12(vec3 albedo,vec3 N,vec3 L,vec3 V,float rough,float metal){
 vec3 H=normalize(L+V+.00001);
 float nl=max(0.,dot(N,L)),nv=max(.015,dot(N,V)),nh=max(.0,dot(N,H));
 float a=rough*rough,a2=a*a,k=(rough+1.)*(rough+1.)*.125;
 float den=nh*nh*(a2-1.)+1.;
 float D=a2/max(.000001,3.141593*den*den);
 float vis=.25/max(.001,(nv*(1.-k)+k)*(nl*(1.-k)+k));
 vec3 F=fresnel12(mix(vec3(.04),albedo,metal),dot(V,H));
 vec3 diffuse=(1.-F)*(1.-metal)*albedo*.31831;
 return (diffuse+F*vis*D)*nl;
}
vec3 film12(vec3 c){
 // Smooth shoulder in linear space, then display encoding.
 c=max(c,vec3(.0));
 c=c*(1.+c*.21)/(1.+c*.94);
 c=sqrt(c);
 float y=dot(c,vec3(.2126,.7152,.0722));
 return mix(vec3(y),c,1.09);
}
float mist12(float d,vec3 view,float y,float storm){
 float slope=-view.y*.048*d;
 float integral=abs(slope)<.001?1.:(1.-exp(-slope))/slope;
 float optical=d*(.00094+.007*storm)*exp(-.048*y)*integral;
 return 1.-exp(-max(optical,0.));
}
`;

// Modeled lobby doors, mullions, light coves, roof lanterns and balconies.
// Each variation derives from the lot, independent of the streaming order.
function frontage12(x,z,w,d,h,style){
 const id=Math.abs(Math.floor(x*31+z*13))%7,high=h>13,front=z-d/2;
 const trim=['#cda76f','#486366','#a25749','#3e5168','#a99377','#547c79','#9e7165'][id];
 let span=style==='tower'?w*.47:2.35;
 const n=style==='tower'?6:2;
 for(let i=0;i<=n;i++)box(x-span*.5+span*i/n,.21,front-.259,.075,2.46,.066,trim);
 box(x,2.65,front-.262,span,.14,.1,trim);
 for(let s of [-1,1]){
  box(x+s*.15,1.16,front-.308,.04,.48,.074,'#ced3c6');
  box(x+s*(span*.5+.28),1.65,front-.179,.115,.69,.18,lampColor10('#ffd19a'))
 }
 if(high){
  if(id%3===0){
   box(x,h+.37,z,w*.64,2.8,d*.63,trim);
   box(x,h+3.17,z,w*.67,.13,d*.66,lampColor10('#5bd2db'))
  }else if(id%3===1){
   for(let k of [-1,1])box(x+k*w*.33,h+.36,z,.22,3.9,.22,'#59666c')
  }else{
   for(let k=0;k<3;k++)box(x,h+.38+k*1.42,z,w*(.68-k*.15),1.44,d*(.64-k*.14),k===1?'#354b57':trim)
  }
  if(id%2===0)for(let k=4.5;k<h-2;k+=6.6){
   const a=x+w*.28;
   box(a,k,front-.47,w*.32,.16,1.16,'#bbbcb9');
   box(a,k+.16,front-1,w*.32,.75,.065,'#466778');
   box(a,k+.91,front-1,w*.32,.054,.09,trim)
  }
 }else if(style==='house'){
  let A=x-w*.525,B=x+w*.525,y=h+.38,t=y+1.7+id*.22;
  for(let s of [-1,1]){
   let e=z+s*d*.524;
   quad([A,y,e],[B,y,e],[B,t,z],[A,t,z],[0,.912,s*.41],trim);
   let u=x+s*w*.5;
   tri([u,y,z-d*.524],[u,y,z+d*.524],[u,t,z],[s,0,0],'#d5c4ac')
  }
 }else{
  box(x,3.06,front-.155,w*.54,.42,.15,trim);
  for(let i=-2;i<=2;i++)box(x+i*.54,3.14,front-.253,.33,.22,.062,lampColor10('#ffda8e'))
 }
}

// A paused high resolution still, independent of the live frame budget.
let photoState26=null;
function photo12(){
 if(modalMode!=='pause'||dead||scene||online19)return;
 modalMode='photo';$('game').classList.add('photograph');
 const state=photoState26={yaw:camYaw,pitch:camPitch,radius:p.car?10:5.5,lens:54,light:look10};
 $('lens26').innerHTML='<label>Orbit<input type="range" id="orbit26" min="-180" max="180" value="0"></label><label>Height<input type="range" id="tilt26" min="-30" max="95" value="12"></label><label>Distance<input type="range" id="radius26" min="2" max="16" step=".5" value="'+state.radius+'"></label><label>FOV<input type="range" id="focal26" min="30" max="92" value="54"></label><button id="sky26"></button><button id="snap26">Save PNG</button>';
 function draw(snap=false){
  if(state!==photoState26)return;
  const backup=[graphics,qualityScale,camPos,camEye,camYaw,camPitch,look10,prefs26,cameraMode,blur9];
  try{
   graphics='ULTRA';qualityScale=1;camPos=camPos.slice();cameraMode='THIRD';blur9=false;
   camYaw=state.yaw;camPitch=state.pitch;look10=state.light;prefs26={...prefs26,fov:state.lens};
   $('sky26').textContent=looks10[look10];render();
   if(snap)canvas.toBlob(blob=>{
    if(!blob){$('snap26').textContent='Capture failed · Retry';return}
    const link=document.createElement('a'),url=URL.createObjectURL(blob);
    link.href=url;link.download='Harbor-City.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
   },'image/png')
  }finally{
   [graphics,qualityScale,camPos,camEye,camYaw,camPitch,look10,prefs26,cameraMode,blur9]=backup;
   if(shadowState)shadowState.last=-100
  }
 }
 let queued=false;
 function redraw(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}}
 $('orbit26').oninput=e=>{state.yaw=camYaw+Number(e.target.value)*PI/180;redraw()};
 $('tilt26').oninput=e=>{state.pitch=Number(e.target.value)*.01;redraw()};
 $('radius26').oninput=e=>{state.radius=Number(e.target.value);redraw()};
 $('focal26').oninput=e=>{state.lens=Number(e.target.value);redraw()};
 $('sky26').onclick=()=>{state.light=(state.light+1)%looks10.length;redraw()};
 $('snap26').onclick=()=>draw(true);
 draw()
}
// Moving, world-aligned sun visibility field. Each texel casts a parallel ray
// against building boxes. Clip the raster loop to each projected silhouette.
// No per-pixel traversal, secondary bounces or DXR requirements.
const rays16={side:192,ox:Infinity,oz:Infinity,texture:null,mask:new Uint8Array(192*192*4),weight:0};
function sunMask16(bytes,n,cx,cz,sun,boxes){
 bytes.fill(0);
 if(sun[1]<=.025)return;
 const dx=sun[0],dz=sun[2],ix=Math.abs(dx)<1e-8?1e12:1/dx,iz=Math.abs(dz)<1e-8?1e12:1/dz;
 const left=cx-n/2+.5,top=cz-n/2+.5;
 for(const q of boxes){
  if(!(q.h>0))continue;
  const depth=Math.min(190,q.h/sun[1]);
  const l=q.x-q.w*.5-left,r=l+q.w,b=q.z-q.d*.5-top,t=b+q.d;
  const x0=Math.max(0,Math.ceil(l-Math.max(0,dx*depth))),x1=Math.min(n-1,Math.floor(r-Math.min(0,dx*depth)));
  const z0=Math.max(0,Math.ceil(b-Math.max(0,dz*depth))),z1=Math.min(n-1,Math.floor(t-Math.min(0,dz*depth)));
  if(x0>x1||z0>z1)continue;
  for(let z=z0;z<=z1;z++){
   const a=(b-z)*iz,c=(t-z)*iz,near=Math.max(0,Math.min(a,c)),far=Math.min(depth,Math.max(a,c));
   if(near>far)continue;
   for(let x=x0;x<=x1;x++){
    const u=(l-x)*ix,v=(r-x)*ix;
    const entry=Math.max(near,Math.min(u,v)),exit=Math.min(far,Math.max(u,v));
    if(exit>=entry){
     const k=4*(z*n+x);
     bytes[k]=Math.max(bytes[k],Math.min(255,Math.round(255*(exit-entry)*1.5)));
    }
   }
  }
 }
}
function updateSun16(rig,cam){
 const q=rays16,s=rig.sun,x=Math.round(cam[0]/32)*32,z=Math.round(cam[2]/32)*32;
 q.weight=interior?0:clamp((s[1]-.025)*10,0,1)*(1-rig.cloud*2);
 if(!q.texture||q.weight>0&&(x!==q.ox||z!==q.oz||Math.abs(s[1]-q.sy)>.003||Math.abs(s[0]-q.sx)>.003||Math.abs(s[2]-q.sz)>.003)){
  q.ox=x;q.oz=z;q.sx=s[0];q.sy=s[1];q.sz=s[2];
  sunMask16(q.mask,q.side,x,z,s,obstacles);
  if(!q.texture)q.texture=texture9(7,q.side,q.side,q.mask);
  else{
   gl.activeTexture(gl.TEXTURE0+7);gl.bindTexture(gl.TEXTURE_2D,q.texture);
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,q.side,q.side,gl.RGBA,gl.UNSIGNED_BYTE,q.mask)
  }
  gl.activeTexture(gl.TEXTURE0)
 }
}
