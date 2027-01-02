'use strict';
// Tileable value noise, encoded XY normals, roughness and local cavity occlusion.
function maps9(N=128){
 let seed=42,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const octaves=Math.log2(N/2);
 let field=new Float32Array(N*N),data=new Uint8Array(N*N*4);
 for(let s=4;s<=N;s*=2){
  let grid=Float32Array.from({length:s*s},rnd);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let u=x*s/N,v=y*s/N,i=u|0,j=v|0;u-=i;v-=j;u=u*u*(3-2*u);v=v*v*(3-2*v);
   let a=(i,j)=>grid[(i%s)+(j%s)*s];
   field[x+y*N]+=((a(i,j)*(1-u)+a(i+1,j)*u)*(1-v)+(a(i,j+1)*(1-u)+a(i+1,j+1)*u)*v)/octaves
  }
 }
 const sample=(x,y)=>field[(x&(N-1))+(y&(N-1))*N],byte=x=>Math.min(255,Math.max(0,Math.round(x)));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let i=(x+y*N)*4,v=sample(x,y),ao=0;
  for(let d of [1,3,7])ao+=Math.max(0,(sample(x-d,y)+sample(x+d,y)+sample(x,y-d)+sample(x,y+d))*.25-v);
  data.set([byte(128+350*(sample(x-1,y)-sample(x+1,y))),byte(128+350*(sample(x,y-1)-sample(x,y+1))),byte(37+v*245),byte(255-ao*350)],i)
 }
 return data
}
// RGBM equirectangular radiance map, 16x range. Sunlight follows game time in the sky shader.
let optics9=null,blur9=true,flash9=0,fx9=[],thunder9=0;
function panorama9(width=512){
 const height=width/2;
 const data=new Uint8Array(width*height*4);
 const lower=new Uint32Array(data.buffer,0,width*(height/2));lower.fill(new Uint32Array(Uint8Array.of(95,127,183,3).buffer)[0]);
 const cos=new Float64Array(width),sin=new Float64Array(width);
 for(let x=0;x<width;x++){cos[x]=Math.cos(x/width*Math.PI*2);sin[x]=Math.sin(x/width*Math.PI*2)}
 for(let y=(height/2);y<height;y++){
  const b=(y/height-.5)*Math.PI,h=Math.sin(b),scale=Math.cos(b),edge=Math.exp(-Math.abs(h)*5);
  for(let x=0;x<width;x++){

  let u=cos[x]*scale,v=sin[x]*scale;
  let s=Math.max(0,-u*.78+h*.54-v*.316),sun=12*s**1350+1.6*s**20;
  let cloud=Math.max(0,Math.sin(13*u+Math.sin(21*v))*Math.cos(11*v+4*h)+Math.sin(23*h+8*u)*.44-.15)*.51;
  let r=.12+.53*edge+sun+cloud,g=.32+.42*edge+sun*.81+cloud,blue=.69+.18*edge+sun*.49+cloud;
  let M=Math.ceil(Math.max(r,g,blue)*255/16),i=(x+y*width)*4;
  const k=255*255/(16*M);
  data[i]=Math.round(r*k);data[i+1]=Math.round(g*k);data[i+2]=Math.round(blue*k);data[i+3]=M
  }
 }
 return data
}
function texture9(unit,w,h,bytes){
 let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
 for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 return t
}
function initOptics9(width=512,skyBytes=panorama9(width)){
 const hdr=texture9(2,width,width/2,skyBytes),blank=texture9(3,1,1,new Uint8Array([0,0,0,255]));
 let post=gl.createProgram();gl.attachShader(post,shader(gl.VERTEX_SHADER,skyV));
 gl.attachShader(post,shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D src; uniform float velocity; varying vec2 uv;
 void main(){vec2 v=uv-.5;vec3 c=texture2D(src,uv).rgb;if(velocity>.00001){
 vec2 delta=v*dot(v,v)*velocity;for(int i=1;i<6;i++)c+=texture2D(src,uv-delta*float(i)).rgb;c/=6.;}
 gl_FragColor=vec4(c,1.);}`));gl.linkProgram(post);
 let o={hdr,blank,post,ok:gl.getProgramParameter(post,gl.LINK_STATUS),u:{}};
 if(o.ok){o.postPos=gl.getAttribLocation(post,'a');o.postSrc=gl.getUniformLocation(post,'src');o.postSpeed=gl.getUniformLocation(post,'velocity')}
 for(let k of ['environment9','reflection9','mirror9','screen9','flash9','tier9'])o.u[k]=gl.getUniformLocation(pr,k);
 gl.uniform1i(o.u.environment9,2);gl.uniform1i(o.u.reflection9,3);gl.useProgram(skyProgram);
 gl.uniform1i(gl.getUniformLocation(skyProgram,'env'),2);gl.uniform1i(gl.getUniformLocation(skyProgram,'clouds26'),1);gl.useProgram(pr);gl.activeTexture(gl.TEXTURE0);return o
}
function planar9(vp,visible,W,H,sky,dynamicCount){
 let o=optics9||(optics9=initOptics9()),tier=qualityScale<.56||graphics==='LOW'?0:graphics==='ULTRA'&&qualityScale>=.7?2:1;
 gl.uniform1f(o.u.tier9,tier);gl.uniform1f(o.u.flash9,flash9);gl.uniform2f(o.u.screen9,W,H);
 gl.uniform1f(o.u.mirror9,0);
 if(!tier||!prefs26.mirror||interior||indoor18()||qualityScale<.61||!(weather==='RAIN'||weather==='STORM'||p.car?.kind==='boat'||!onLand(p.x,p.z,29)))return;
 if(!o.fbo){
  o.tex=texture9(3,384,216,null);o.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.tex,0);
  let depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,384,216);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  o.complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 if(!o.complete)return;
 gl.activeTexture(gl.TEXTURE0+3);gl.bindTexture(gl.TEXTURE_2D,o.blank);gl.bindFramebuffer(gl.FRAMEBUFFER,o.fbo);gl.viewport(0,0,384,216);
 gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const flip=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,p.car?.kind==='boat'?-.54:.28,0,1]);
 gl.uniformMatrix4fv(loc.vp,false,mMult(vp,flip));gl.uniform1f(o.u.mirror9,-1);
 for(let group of [tiles,loadedSectors])for(let q of group.values())if(!q.large&&visible(q,group===tiles?58:160,165)){
  setAttrib(q.buffer);gl.drawArrays(gl.TRIANGLES,0,q.count)
 }
 if(dynamicCount){setAttrib(dynamicBuf);gl.drawArrays(gl.TRIANGLES,0,dynamicCount)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.activeTexture(gl.TEXTURE0);
 gl.uniformMatrix4fv(loc.vp,false,vp);gl.uniform1f(o.u.mirror9,1)
}
function motion9(W,H){
 let o=optics9;if(!blur9||!o?.ok||!p.car||velocity<14||graphics==='LOW'||qualityScale<.62||scene)return;
 if(!o.frame||o.W!==W||o.H!==H){if(o.frame)gl.deleteTexture(o.frame);o.frame=texture9(4,W,H,null);o.W=W;o.H=H}
 gl.activeTexture(gl.TEXTURE0+4);gl.bindTexture(gl.TEXTURE_2D,o.frame);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H);
 gl.useProgram(o.post);gl.disable(gl.DEPTH_TEST);let a=o.postPos;gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.uniform1i(o.postSrc,4);gl.uniform1f(o.postSpeed,Math.min(.046,(velocity-14)*.001));gl.drawArrays(gl.TRIANGLES,0,6);gl.useProgram(pr);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST)
}
function emit9(q,kind,n){
 let back=kind==='spark'?2:-1.44;
 for(let i=0;i<n&&fx9.length<100;i++)fx9.push({kind,x:q.x+Math.sin(q.a)*back+(Math.random()-.5)*1.6,z:q.z+Math.cos(q.a)*back,y:.32,dx:Math.random()*3-1.5,dz:Math.random()*3-1.5,dy:Math.random()*2+1,age:0})
}
function stepFX9(dt){
 flash9=Math.max(0,flash9-dt*3.6);if(weather==='STORM'&&elapsed>thunder9){thunder9=elapsed+5+Math.random()*9;flash9=input19.flash?.48:0;oneShot14({x:p.x+9,z:p.z-4},'thunder')}
 let active=0;
 for(const f of fx9){
  f.age+=dt;if(f.age>=.67)continue;
  f.dy-=dt*(f.kind==='smoke'?2:10);
  const hit=sweep27(f,dt,.024,f.kind==='spark'?.45:.12);
  if(hit){
   if(f.kind==='spray'||f.kind==='dust')continue;
   if(f.kind==='spark'&&(f.bounces=(f.bounces||0)+1)>3)continue
  }
  fx9[active++]=f
 }
 fx9.length=active

}
function drawFX9(){for(let f of fx9){let r=f.kind==='smoke'?.036+f.age*.11:.033;box(f.x,f.y,f.z,r,r*1.5,r,f.kind==='spark'?'#ffb240':f.kind==='spray'?'#def6f6':f.kind==='dust'?'#ad916c':'#788287')}}

// Dedicated low-cost path keeps the texture-heavy fragment program off slow GPUs.
let lean9=null;
function fastPipeline9(vp,sky,sun,rig){
 if(graphics!=='LOW'&&qualityScale>=.56)return;
 if(!lean9){
  let prog=gl.createProgram();
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,`${lightingGL10}
attribute vec3 aPos,aNorm,aCol;
   uniform mat4 vp;uniform vec3 sun;uniform float flash10;varying mediump vec4 shade;varying highp vec3 wall11,position12;
   void main(){
    gl_Position=vp*vec4(aPos,1.);
    wall11=aCol;if(aCol.r>1.9&&aCol.b<1.01)wall11.r=fract(aCol.r);position12=aPos;vec3 base=abs(wall11);
    vec3 lit=illuminate10(wall11,aNorm,sun)+flash10*vec3(.65,.8,1.);
    shade=vec4(lit*1.045+.009,.28+.72*step(.06,length(base)));
   }`));
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`precision highp float;
${quay21}
   ${facade11}
   ${field12}
   uniform sampler2D surface12;
   uniform float weather12;
   varying mediump vec4 shade;varying highp vec3 wall11,position12;uniform vec3 sky;uniform float lamps10;
   void main(){
    if(wall11.b>49.){gl_FragColor=vec4(.018,.024,.042,.46*(1.-smoothstep(.1,1.,wall11.r)));return;}
    if(wall11.b>39.){gl_FragColor=vec4(marketFinish(wall11,position12,lamps10),1.);return;}
    // The road and sea span several blocks in a single triangle.
    float depth=1./gl_FragCoord.w;
    float fog=smoothstep(58.,178.,depth);
    vec3 c=shade.rgb;
    vec4 light=indirect12(position12,vec3(0.,1.,0.));
    c*=.62+.38*light.a+light.rgb*.215;
    if(position12.y<.26&&shade.a>.9){
     vec4 noise=texture2D(surface12,position12.xz*.42);
     c*=(1.+(noise.b-.62)*.35)*(1.-.34*roadShade16(position12));
     if(position12.y<-.14||weather12>.2)c=mix(c,sky,min(.52,.0017*depth+weather12*.32)*(.45+noise.b));
    }
    c=sidewalk21(c,position12,lamps10);
    gl_FragColor=vec4(mix(ceiling18(architecture(c,wall11,lamps10,depth,sky),wall11,position12),sky,fog),shade.a);
   }`));
  for(let a of ['aPos','aNorm','aCol'])gl.bindAttribLocation(prog,loc[a],a);
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
  lean9={prog};for(let k of ['clock18','bounds18','lamps18','sunField16','sunPatch16','center12','bounce12','blocks12','surface12','weather12','vp','sky','sun','key10','fill10','lamps10','flash10'])lean9[k]=gl.getUniformLocation(prog,k)
 }
 const u=lean9;gl.useProgram(u.prog);bindField12(u);gl.uniform1i(u.surface12,1);gl.uniform1f(u.weather12,rig.cloud);gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.sky,sky);gl.uniform3fv(u.sun,sun);gl.uniform1f(u.flash10,flash9);uploadRig10(u,rig)
}

// Each lighting preset samples the same continuous 24-hour curve as live play.
// Only the render clock changes. Missions, traffic and saves keep their own time.
const looks10=['Live','Golden hour','Night','Noon','Dawn'],hours10=[null,17.36,22,12,6.35];
let look10=0;
function lightRig10(hour,cloud){
 const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
 function smooth(a,b,x){let k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)}
 const t=(hour-6)*TAU/24,h=Math.sin(t),east=Math.cos(t),clear=1-cloud*2.2;
 const daylight=smooth(-.31,.36,h),gold=(1-smooth(.06,.54,Math.abs(h-.055)))*smooth(-.31,.01,h)*clear;
 const twilight=1-smooth(.02,.26,Math.abs(h+.095)),lamps=1-smooth(-.19,.31,h);
 const sun=norm([.29*east-.22*h,h,-.953*east-.19*h]);
 const direct=norm([sun[0],Math.max(.19,Math.abs(sun[1])),sun[2]]);
 let horizon=mix([.105,.135,.29],[.58,.866,.99],daylight);
 horizon=mix(horizon,[.87,.29,.53],twilight*clear*.85);
 horizon=mix(horizon,east>0?[1,.57,.49]:[1,.595,.32],gold*.94);
 let top=mix([.008,.018,.082],[.028,.31,.744],daylight);
 top=mix(top,[.156,.092,.46],gold*.88);
 let haze=mix([.085,.128,.24],[.52,.63,.745],daylight);
 horizon=mix(horizon,haze,cloud*2.36);
 top=mix(top,haze.map(v=>v*.55),cloud*2.3);
 let fill=mix([.368,.46,.67],[.66,.795,.97],daylight);
 fill=mix(fill,[.64,.57,.837],gold*.92);
 fill=mix(fill,[.49,.61,.75],cloud*daylight);
 let key=mix([.105,.135,.215],[.55,.462,.335],daylight);
 key=mix(key,[.92,.454,.16],gold);
 key=key.map(x=>x*clear);
 return {horizon,top,sun,direct,daylight,gold,lamps,fill,key,cloud,clear};
}
const lightingGL10=`
uniform vec3 fill10,key10;
uniform float lamps10;
vec3 illuminate10(vec3 col,vec3 n,vec3 lightDir){
 vec3 base=abs(col);
 if(col.b>=2.){
  float id=fract(col.b);
  base=mix(vec3(.88,.74,.619),vec3(.41,.59,.68),id);
  if(floor(col.b)==6.)base=mix(vec3(.75,.82,.78),vec3(.93,.625,.48),id);
 }
 bool window10=col.b< -1.;
 vec3 emitter=base;
 if(window10){emitter.b-=1.;base=vec3(.24,.415,.495);}
 float incidence=max(dot(n,normalize(lightDir)),0.);
 vec3 ambient10=fill10*(.9+.1*n.y);
 vec3 lit=base*(ambient10+key10*incidence);
 float luma=dot(lit,vec3(.2126,.7152,.0722));
 lit=mix(vec3(luma),lit,1.16);
 // Negative blue marks bulbs and signs. Red and green are reserved for vehicle and skin materials.
 if(col.b<0.)lit=mix(lit,emitter*(window10?.87:1.17),lamps10);
 return max(lit,vec3(.006,.009,.02));
}`;
function lampColor10(col){let c=color(col);return [c[0],c[1],-Math.max(.001,c[2])]}
function uploadRig10(u,rig){
 gl.uniform1f(u.clock18,hours10[look10]??day);
 const r=indoor18()||doorway18(p,6);
 if(r&&(r.slide||indoor18())){
  gl.uniform4f(u.bounds18,r.x,r.z,r.w*.5-.03,r.d*.5-.03);
  gl.uniform3f(u.lamps18,r.axis?0:r.width18*.22,r.axis?r.width18*.22:0,r.shop||r.style==='office'?1:0)
 }else gl.uniform4f(u.bounds18,0,0,-1,-1);
 gl.uniform3fv(u.fill10,rig.fill);gl.uniform3fv(u.key10,rig.key);gl.uniform1f(u.lamps10,rig.lamps)
}
const shopLights10=[];
let glow10;
function makeGlow10(){
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec3 aPos,aCol,aNorm;uniform mat4 vp;
 varying vec3 tint;varying vec3 fall;
 void main(){gl_Position=vp*vec4(aPos,1.);tint=aCol;fall=aNorm;}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float;
 varying vec3 tint;varying vec3 fall;
 void main(){
  float r2=dot(fall.xy,fall.xy), edge=max(0.,1.-r2);
  float glow=edge*edge/(1.+r2*fall.z);
  gl_FragColor=vec4(tint*glow,0.);
 }`));
 for(let k of ['aPos','aNorm','aCol'])gl.bindAttribLocation(program,loc[k],k);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return {disabled:true};
 return {program,buf:gl.createBuffer(),vp:gl.getUniformLocation(program,'vp')}
}
// One additive, depth-tested batch for the light pools, night halos and wet streaks.
function localLights10(vp,view,rig,visible){
 if(interior)return;
 const strength=Math.max(rig.lamps,rig.cloud*1.65);
 if(strength<.015&&!cops.length)return;
 const g=glow10||(glow10=makeGlow10());if(g.disabled)return;
 let mesh=[],right=[view[0],view[4],view[8]],up=[view[1],view[5],view[9]];
 function patch(x,y,z,axisA,axisB,r,s,c,k,fall){
  if(k<.005)return;
  for(let [a,b] of [[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]]){
   mesh.push(x+axisA[0]*r*a+axisB[0]*s*b,y+axisA[1]*r*a+axisB[1]*s*b,z+axisA[2]*r*a+axisB[2]*s*b,a,b,fall,c[0]*k,c[1]*k,c[2]*k)
  }
 }
 function halo(x,y,z,r,c,k){
  let dx=camPos[0]-x,dy=camPos[1]-y,dz=camPos[2]-z;
  let s=.36/Math.max(1,Math.hypot(dx,dy,dz));
  patch(x+dx*s,y+dy*s,z+dz*s,right,up,r,r,c,k,18)
 }
 const X=[1,0,0],Z=[0,0,1],amber=[1,.52,.15],ice=[.58,.82,1],red=[1,.032,.012];
 for(let q of streetLamps)if(visible(q,8,92)){
  const x=q.x,z=q.z+1.25;
  halo(x,5,z,2.1,amber,strength*.98);
  patch(x,.187,z,X,Z,6,6,amber,strength*.42,1.1);
  if(rig.cloud>.2)patch(x,.19,z,X,Z,1.3,8,amber,strength*.29,3)
 }
 if(online19)for(const v of venues26){
  const q=tide17.parcels[v.id],pos=coords18(q,0,-1.66);
  if(!visible(pos,10,64))continue;
  const tint=color(v.tint);
  patch(pos.x,2.98,pos.z,q.axis?Z:X,up,4.6,1.23,tint,strength*.42,4);
  patch(pos.x,.187,pos.z,q.axis?Z:X,q.axis?X:Z,5,3,tint,strength*.34,2)
 }
 for(let q of shopLights10)if(visible(q,10,80)){
  patch(q.x,2.95,q.z,X,[0,1,0],q.r*1.6,1.36,q.tint,strength*.58,5);
  patch(q.x,.185,q.z-1.4,X,Z,q.r,4,q.tint,strength*.33,1.5)
 }
 for(const q of moving18)if(q.slide>.02&&visible(q,16,56)){
  patch(q.fx,.202,q.fz,q.axis?Z:X,q.axis?X:Z,2.8,4.1,q.shop?ice:amber,q.slide*strength*.37,1.6)
 }
 function vehicle(q,police){
  if(q.kind==='boat'||!visible(q,8,42))return;
  let m=!police&&modelFor(q),s=Math.sin(q.a),c=Math.cos(q.a),axis=[c,0,-s],forward=[s,0,c];
  let z=m?m.l*.5:2.25,w=m?m.w:1.89,h=m?m.h:1.48,bike=q.kind==='bike';
  if(police&&q.state!=='PATROL'){
   let k=Math.floor(elapsed*7)%2,tint=k?red:[.055,.36,1];
   halo(q.x+(k?-.43:.43)*c,h+.32,q.z-(k?-.43:.43)*s,1.64,tint,1.05);
   patch(q.x,.18,q.z,axis,forward,5.5,5.5,tint,.32,1.4)
  }
  if(!q.owner&&!q.ai&&!police)return;
  if(strength<.015)return;
  const front=(camPos[0]-q.x)*s+(camPos[2]-q.z)*c>0;
  let end=front?z-Math.min(.32,(q.damage||0)*.0032):-z;
  if(!firstPerson()||q!==p.car){
   for(let side of bike?[0]:[-1,1]){
    let u=side*w*.28;
    if(!front||q.damage<=65)halo(q.x+s*end+c*u,bike?.92:h*.46,q.z+c*end-s*u,.86,front?ice:red,!front&&q.braking13?1.29:strength*.86)
   }
  }
  if(!(q.damage>65)){
   let range=q===p.car?7:4.5;
   patch(q.x+s*(z+range),.158,q.z+c*(z+range),axis,forward,bike?2:3.4,range+.7,ice,.32*strength,.36)
  }
  patch(q.x-s*(z+.62),.16,q.z-c*(z+.62),axis,forward,w,1.9,red,(rig.cloud+.14)*strength,1)
 }
 for(let q of cars)vehicle(q,false);for(let q of cops)vehicle(q,true);
 if(!mesh.length)return;
 gl.useProgram(g.program);gl.uniformMatrix4fv(g.vp,false,vp);
 gl.bindBuffer(gl.ARRAY_BUFFER,g.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.DYNAMIC_DRAW);
 setAttrib(g.buf);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,mesh.length/9);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);gl.useProgram(pr);
}

// One parametrized wall per elevation. The blue channel packs bay style and a
// stable building seed. Surface coordinates are measured in floors and bays.
const facade11=`
uniform float clock18;
uniform vec4 bounds18;
uniform vec3 lamps18;
vec3 ceiling18(vec3 shaded,vec3 paint,vec3 at){
 vec2 delta=abs(at.xz-bounds18.xy);
 if(at.y<.10||at.y>3.16||any(greaterThan(delta,bounds18.zw)))return shaded;
 vec2 offset=delta-lamps18.xy;
 float dy=3.04-at.y;
 float lux=1./(1.+.092*(dot(offset,offset)+dy*dy));
 vec3 bulb=mix(vec3(1.,.798,.57),vec3(.93,.951,1.),lamps18.z);
 vec3 finish=min(abs(paint),vec3(1.));
 float gap=min(bounds18.z-delta.x,bounds18.w-delta.y);
 float corner=1.-.22*exp(-max(0.,gap)*2.5)-.14*exp(-abs(at.y-.154)*5.);
 float spot=exp(-.34*dot(offset,offset));
 vec3 interiorLight=finish*bulb*(.56+.75*lux+.32*spot)*corner;
 return mix(shaded,interiorLight,.79);
}

vec3 architecture(vec3 wall,vec3 coord,float dusk,float depth,vec3 horizon){
 if(coord.b<2.)return wall;
 vec2 id=floor(coord.xy);
 float style=floor(coord.z)-3.;
 vec2 uv=fract(coord.xy);
 float seed=fract(coord.z);
 float n=fract(52.982*fract(dot(id,vec2(.06711,.00584))+seed));
 float curtain=step(.64,n);
 vec2 span=vec2(.30,.251);
 if(style==1.)span=vec2(.459,.358);
 if(style==2.)span=vec2(.405,.276);
 if(style==3.)span=vec2(.254,.307);
 vec2 edge=span-abs(uv-.5);
 float border=min(edge.x,edge.y);
 float aa=clamp(depth*.00042,.003,.105);
 float pane=smoothstep(-aa,aa,border);
 float trim=smoothstep(-aa-.034,aa-.034,border)-pane;
 float jamb=1.-smoothstep(.008,.015+aa,abs(uv.x-.5));
 float blind=curtain*smoothstep(.51,.53,uv.y+.19*n);
 // Occupancy is continuous across midnight. Stagger the household
 // wake-up and evening, and let office floors empty earlier.
 float wake=fract(n*11.67+seed);
 float hours=mod(clock18+8.,24.);
 float late=style==1.||style==2.?4.2:7.1;
 float on=smoothstep(1.+wake,1.27+wake,hours)*(1.-smoothstep(late+3.9*n,late+3.9*n+.32,hours));
 float early=smoothstep(12.+2.9*wake,12.34+2.9*wake,hours)*(1.-smoothstep(15.,16.4,hours));
 float room=max(max(on,early)*step(.19,n),step(.929,n)*.72);
 if(style>=4.){
  float start=floor(coord.z)-7.,duration=floor(seed*32.);
  room=step(mod(clock18-start+24.,24.),duration-.001)*.94;
  span=vec2(.49,.48);
  pane=smoothstep(-aa,aa,min(.49-abs(uv.x-.5),.48-abs(uv.y-.5)));
  trim=0.;
 }
 vec3 glass=mix(vec3(.043,.126,.199),horizon,(.17+.22*uv.y+.09*n)*(1.-.62*dusk));
 glass+=vec3(.10,.16,.185)*blind;
 vec3 bulb=mix(vec3(1.,.595,.237),vec3(1.,.859,.586),fract(13.*n));
 if(n>.91)bulb=vec3(.40,.76,1.);
 float spill=1.-smoothstep(.02,.54,length((uv-vec2(.55,.68))*vec2(1.28,1.)));
 glass=mix(glass,bulb*(.56+.28*uv.y+.31*spill-.26*blind),room*dusk);
 if(depth<68.&&room>.38&&dusk>.18){
  float drift=fract(n*43.+clock18*3.);
  vec2 person=uv-vec2(mix(-.26,1.26,drift),.52);
  float head=1.-smoothstep(.038,.052,length(person));
  float shoulders=(1.-smoothstep(.068,.095,abs(person.x)))*(1.-smoothstep(-.095,-.045,person.y));
  glass*=1.-max(head,shoulders)*.43*step(.66,wake)*dusk*(1.-blind);
 }
 glass*=1.-.46*jamb-.21*smoothstep(.035+aa, .105+aa, uv.y-.5)*step(edge.y,.045);
 // Staggered masonry with a recessed reveal and a separate sill highlight.
 vec3 coat=wall*(.94+.06*uv.y);
 float near26=1.-smoothstep(18.,68.,depth);
 if(style!=1.&&style<4.&&near26>.0){
  vec2 blocks=coord.xy*vec2(6.,13.);
  blocks.x+=mod(floor(blocks.y),2.)*.5;
  vec2 mortar=min(fract(blocks),1.-fract(blocks));
  float joint=1.-smoothstep(.015,.06+aa*3.,min(mortar.x,mortar.y*.6));
  float tint=fract(52.982*fract(dot(floor(blocks),vec2(.06711,.00584))));
  coat*=1.+near26*((tint-.5)*.114-.116*joint);
 }
 float lintel=1.-smoothstep(.0,.093+aa,edge.y);
 glass*=1.-.34*near26*lintel*step(.5,uv.y);
 glass+=near26*.094*step(uv.y,.5)*lintel;
 coat*=1.-.23*near26*(1.-smoothstep(.0,.073+aa,abs(border+.048)))*step(uv.y,.5);
 coat*=1.-.19*(1.-smoothstep(.012,.024+aa,uv.y));
 return mix(coat*(1.-trim*.55),glass,pane);
}`;
function elevation11(x,z,w,d,h,col,type,entry){
 const style=type==='office'||type==='tower'?1+(Math.floor(Math.abs(x+z))%2):type==='house'?3:0;
 const tag=3+style+.01+.97*Math.abs(Math.sin(x*.735+z*.139)),bottom=h<6?.48:1.02;
 const floors=Math.max(1,Math.round((h-bottom)/3.3));
 let cc=color(col);
 for(let dir of [1,-1])for(let axis of [0,1]){
  const n=axis?[dir,0,0]:[0,0,dir],span=axis?d:w,cols=Math.max(2,Math.round(span/(style===1?2.36:3.3)));
  let pt=(u,y)=>axis?[x+dir*w/2,y,z+u*span]:[x+u*span,y,z+dir*d/2];
  if(entry&&dir===entry.side&&axis===Number(entry.axis)){
   // Cut a physical aperture, preserving facade UV continuity across it.
   function section(l,r,y,t){
    for(const [u,v] of [[l,y],[r,y],[r,t],[l,y],[r,t],[l,t]])vert(pt(u,v),n,[(u+.5)*cols,(v-bottom)*floors/(h-bottom),tag])
   }
   const edge=1.105/span;
   section(-.5,-edge,bottom,h);section(edge,.5,bottom,h);section(-edge,edge,2.59,h);
   for(const [l,r] of [[-.5,-edge],[edge,.5]])quad(pt(l,.035),pt(r,.035),pt(r,bottom),pt(l,bottom),n,cc);
   continue
  }
  // Interpolate UV across both triangles, with a solid stone plinth below.
  let a=pt(-.5,bottom),b=pt(.5,bottom),c=pt(.5,h),e=pt(-.5,h);
  for(let [v,i,j] of [[a,0,0],[b,cols,0],[c,cols,floors],[a,0,0],[c,cols,floors],[e,0,floors]])vert(v,n,[i,j,tag]);
  quad(pt(-.5,.04),pt(.5,.04),b,a,n,cc)
 }
}

// Use the existing city broad phase. Sweep against expanded boxes so a
// fast particle cannot skip a thin pole or the edge of a wall.
function rainSurface27(x,z){
 let top=sole26({x,z});
 const bucket=obstacleGrid.get(Math.floor(x/OBST_GRID)*2048+Math.floor(z/OBST_GRID));
 if(bucket)for(const b of bucket)if(b.h>top&&Math.abs(b.x-x)<=b.w/2&&Math.abs(b.z-z)<=b.d/2)top=b.h;
 return top
}
const axes27=['x','y','z'];
function sweep27(f,dt,r,bounce,glass=false){
 const vx=glass?'vx':'dx',vy=glass?'vy':'dy',vz=glass?'vz':'dz';
 const dx=f[vx]*dt,dy=f[vy]*dt,dz=f[vz]*dt;
 let time=1,axis=-1,dir=0;
 const ground=sole26(f)+r;
 if(dy<=0&&f.y+dy<=ground){
  time=Math.max(0,(ground-f.y)/Math.min(-1e-8,dy));axis=1;dir=1
 }
 const x0=Math.floor((f.x+Math.min(dx,0))/OBST_GRID),x1=Math.floor((f.x+Math.max(dx,0))/OBST_GRID);
 const z0=Math.floor((f.z+Math.min(dz,0))/OBST_GRID),z1=Math.floor((f.z+Math.max(dz,0))/OBST_GRID);
 for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){
  const bucket=obstacleGrid.get(ix*2048+iz);if(!bucket)continue;
  for(const b of bucket){
   const w=b.w*.5+r,d=b.d*.5+r,h=b.h??2;
   if(Math.abs(f.x-b.x)>w+Math.abs(dx)||Math.abs(f.z-b.z)>d+Math.abs(dz)||f.y>h+r+Math.abs(dy))continue;
   let entry=-Infinity,exit=time,face=-1,sign=0;
   for(let i=0;i<3;i++){
    const o=f[axes27[i]],v=i===0?dx:i===1?dy:dz;
    const a=i===0?b.x-w:i===1?-r:b.z-d,c=i===0?b.x+w:i===1?h+r:b.z+d;
    if(Math.abs(v)<1e-9){if(o<a||o>c){exit=-1;break}continue}
    const start=((v>0?a:c)-o)/v,end=((v>0?c:a)-o)/v;
    if(start>entry){entry=start;face=i;sign=v>0?-1:1}
    exit=Math.min(exit,end);
    if(entry>exit)break
   }
   if(entry>=0&&entry<=exit){time=entry;axis=face;dir=sign}
  }
 }
 f.x+=dx*time;f.y+=dy*time;f.z+=dz*time;
 if(axis<0)return 0;
 f[axes27[axis]]+=dir*.001;
 if(axis===1&&dir>0)f.y=Math.max(ground,f.y);
 f[vx]*=axis===0?-bounce:.76;f[vy]*=axis===1?-bounce:.76;f[vz]*=axis===2?-bounce:.76;
 return axis===1&&dir>0?2:1
}
