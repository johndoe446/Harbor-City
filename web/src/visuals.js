'use strict';
/* Original rendering and camera expansion. The equipment meshes are fictional game props. */
const FRAME_TARGET=60,FRAME_INTERVAL=1000/FRAME_TARGET;
let cameraMode='THIRD',loadout=['sidearm','sidearm'],fpsMeasured=0,renderedFrames=0,renderQuality=1,shadowState=null;
const equipment=[
 {id:'sidearm',name:'Harbor Sidearm',short:'SIDEARM',shape:'compact'},
 {id:'sport',name:'Coastal Carbine',short:'CARBINE',shape:'long'},
 {id:'none',name:'Holstered',short:'HOLSTERED',shape:'none'}
];
function currentEquipment(){return equipment.find(w=>w.id===loadout[active])||equipment[0]}
function switchCamera(){if(scene||!playing)return;
 auto16=false;
 if(overhead16()){aerial16=false;cameraMode='THIRD';updateVisualHUD();return}
 cameraMode=cameraMode==='THIRD'?'FIRST':'THIRD';camPitch=cameraMode==='FIRST'?0:.14;camPos=cameraMode==='FIRST'?[p.x,1.6,p.z]:[p.x-Math.sin(camYaw)*6,3.2,p.z-Math.cos(camYaw)*6];updateVisualHUD();save(true);notify(cameraMode==='FIRST'?'First-person view':'Third-person view')}
function cycleEquipment(){if(!playing||scene||p.car)return;let i=equipment.findIndex(w=>w.id===loadout[active]);loadout[active]=equipment[(i+1)%equipment.length].id;updateVisualHUD();save(true);notify(currentEquipment().name)}
function firstPerson(){return cameraMode==='FIRST'&&!scene&&playing}
function frameGate(now,then){return now-then>=1000/prefs26.fps-.35}
function renderBudget(){return graphics==='LOW'?{pixels:420000,cap:.9,draw:160,people:60,shadows:false}:graphics==='ULTRA'?{pixels:2380000,cap:2,draw:330,people:88,shadows:true}:graphics==='HIGH'?{pixels:1500000,cap:1.55,draw:270,people:76,shadows:true}:{pixels:1160000,cap:1.38,draw:245,people:66,shadows:true}}
function updateVisualHUD(){
 $('viewBtn').textContent=cameraMode==='FIRST'?'1ST':'3RD';$('viewBtn').setAttribute?.('aria-label','Switch camera, currently '+(cameraMode==='FIRST'?'first person':'third person'));
 if(overhead16()){$('viewBtn').setAttribute?.('aria-label','Return to 3D camera');$('viewBtn').textContent='TOP';$('viewBtn').setAttribute?.('aria-label','Return to 3D camera')}
 $('gearBtn').textContent=p.car?'GEAR':currentEquipment().short;$('gearBtn').disabled=!!p.car;
 $('aimReticle').style.display=playing&&!scene&&!paused&&!p.car&&currentEquipment().id!=='none'?'block':'none';
 $('fpsLabel').textContent=(fpsMeasured?fpsMeasured+' FPS':prefs26.fps+' FPS MAX');
}
function visualSave(){return {cameraMode,loadout:[...loadout]}}
function visualLoad(v){cameraMode=v?.cameraMode==='FIRST'?'FIRST':'THIRD';loadout=[0,1].map(i=>equipment.some(w=>w.id===v?.loadout?.[i])?v.loadout[i]:'sidearm')}
// A sloped, beveled prop silhouette. Its geometry is an artwork mesh, not functional weapon CAD.
function propMesh(origin,a,style,scale=1,flash=0){
 if(style==='none')return;
 let ss=Math.sin(a),cc=Math.cos(a);
 function pt(u,y,z){return [origin[0]+(u*cc+z*ss)*scale,origin[1]+y*scale,origin[2]+(-u*ss+z*cc)*scale]}
 function part(u,y,z,w,h,d,col){const p=pt(u,y,z);box(p[0],p[1],p[2],w*scale,h*scale,d*scale,col,a)}
 function bevel(y,z,w,h,d,c1,c2){
  const k=Math.min(w,h)*.19,poly=[[-w/2+k,0],[w/2-k,0],[w/2,k],[w/2,h-k],[w/2-k,h],[-w/2+k,h],[-w/2,h-k],[-w/2,k]];
  for(let i=0;i<poly.length;i++){let v=poly[i],n=poly[(i+1)%poly.length];let normal=norm([n[1]-v[1],v[0]-n[0],0]);normal=[normal[0]*cc,normal[1],-normal[0]*ss];quad(pt(v[0],y+v[1],z-d/2),pt(n[0],y+n[1],z-d/2),pt(n[0],y+n[1],z+d/2),pt(v[0],y+v[1],z+d/2),normal,i%3===0?c2:c1)}
  for(let i=1;i<poly.length-1;i++){let [u1,y1]=poly[0],[u2,y2]=poly[i],[u3,y3]=poly[i+1];tri(pt(u1,y+y1,z+d/2),pt(u2,y+y2,z+d/2),pt(u3,y+y3,z+d/2),[ss,0,cc],c2);tri(pt(u1,y+y1,z-d/2),pt(u3,y+y3,z-d/2),pt(u2,y+y2,z-d/2),[-ss,0,-cc],c1)}
 }
 if(style==='compact'){
  bevel(0,.06,.075,.084,.29,'#42484e','#727b80');
  bevel(-.036,-.015,.065,.042,.23,'#222d34','#35424a');
  bevel(-.147,-.056,.061,.124,.108,'#252b30','#383f43');
  part(0,-.151,-.055,.067,.014,.116,'#121b20');
  part(0,.083,-.057,.043,.014,.045,'#252d34');
  part(0,.083,.161,.024,.013,.026,'#252d34');
  part(.039,.022,-.025,.007,.046,.075,'#667078');part(-.039,.022,-.025,.007,.046,.075,'#667078');
  for(let i=0;i<5;i++)for(let dir of [-1,1])part(dir*.038,.012,-.104+i*.014,.003,.057,.004,'#323b43');
  part(0,.022,.208,.035,.038,.018,'#161e24');
 }else{
  bevel(-.035,.10,.09,.12,.43,'#4c555c','#75818a');
  bevel(-.022,.37,.085,.087,.25,'#293b42','#4f6067');
  bevel(-.016,-.18,.082,.091,.20,'#303d44','#59646a');
  bevel(-.155,-.025,.068,.128,.11,'#253138','#475259');
  part(0,.089,.04,.038,.028,.085,'#20282e');part(0,.081,.39,.032,.024,.035,'#253037');
  for(let i=0;i<5;i++)for(let k of [-1,1])part(k*.045,.004,.30+i*.025,.005,.044,.013,'#3b4950');
  bevel(.012,.52,.042,.044,.12,'#323d43','#59656e');part(0,.024,.592,.022,.023,.014,'#151d23');
 }
 if(flash>0){let end=style==='compact'?.235:.61,base=pt(0,.04,end);let n=pt(0,.04,end+.22*flash);tube(base,n,.055*scale*flash,.012*scale,'#ffc56b');orb(n[0],n[1],n[2],.037*scale,.037*scale,.065*scale,'#fff1cc',5)}
}
function heldPosition(q,compact=true){let s=Math.sin(q.a),c=Math.cos(q.a),z=compact?.38:.40;return [q.x-.15*c+z*s,1.13,q.z+.15*s+z*c]}
function drawHeldEquipment(q){let w=equipment.find(v=>v.id===loadout[active])||equipment[0];if(w.shape==='none')return;let kick=Math.max(0,1-(elapsed-lastShot)/.13);let at=heldPosition(q,w.shape==='compact');at[1]-=reloadMotion9()*.39+(cover9?.34:0);at[2]-=Math.cos(q.a)*kick*.045;at[0]-=Math.sin(q.a)*kick*.045;propMesh(at,q.a,w.shape,1,kick>.64?kick:0)}
function drawFirstPersonView(W,H){
 if(!firstPerson())return;
 vertices=[];
 if(p.car)drawCockpit(W,H);
 else{
  let w=currentEquipment(),walk=!!(keys.w||keys.s||keys.a||keys.d||Math.hypot(stick.x,stick.y)>.12);
  let bob=walk?Math.sin(elapsed*9)*.022:Math.sin(elapsed*2)*.004,kick=Math.max(0,1-(elapsed-lastShot)/.14);
  let shift=W/H<.85?-.105:-.29,y=-.25+bob+kick*.07-reloadMotion9()*.27,z=.58-kick*.07;
  if(w.shape==='none'){orb(-.25,-.42+bob,.60,.066,.08,.085,p.skin,7);orb(.26,-.43-bob,.6,.066,.08,.085,p.skin,7)}
  else{
   // Visible sleeves and hands, camera-space prop animation.
   tube([-.35,-.66,.28],[shift-.035,y-.12,z-.015],.085,.059,p.shirt);
   tube([.19,-.65,.30],[shift+.065,y-.10,z+.115],.08,.052,p.shirt);
   orb(shift-.018,y-.083,z-.012,.059,.075,.057,p.skin,10);
   orb(shift+.048,y-.074,z+.09,.048,.055,.07,p.skin,10);
   propMesh([shift,y,z],0,w.shape,1.28,kick>.65?kick:0);
  }
 }
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(loc.vp,false,mMult(perspective(63*PI/180,W/H,.035,8),lookAt([0,0,0],[0,0,1])));gl.uniform3fv(loc.eye,[0,0,0]);gl.uniform1f(loc.viewModel,1);gl.uniform1f(loc.shadowStrength,0);
 const data=new Float32Array(vertices);gl.bindBuffer(gl.ARRAY_BUFFER,dynamicBuf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);setAttrib(dynamicBuf);gl.drawArrays(gl.TRIANGLES,0,data.length/9);gl.uniform1f(loc.viewModel,0);
}
function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])}
function initShadowMap(){
 try{
  const size=1024,prog=gl.createProgram();const vs='attribute vec3 pos;uniform mat4 lightVP;void main(){gl_Position=lightVP*vec4(pos,1.);}';
  const fs='precision highp float;void main(){float d=gl_FragCoord.z;float a=floor(d*255.0)/255.0;gl_FragColor=vec4(a,fract(d*255.0),0.0,1.0);}';
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('shadow shader');
  const fbo=gl.createFramebuffer(),depth=gl.createRenderbuffer(),texture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(!complete)return {enabled:false};
  return {enabled:true,size,prog,fbo,texture,pos:gl.getAttribLocation(prog,'pos'),light:gl.getUniformLocation(prog,'lightVP'),cx:Infinity,cz:Infinity,last:-100,vp:new Float32Array(16)}
 }catch(e){gl.bindFramebuffer(gl.FRAMEBUFFER,null);return {enabled:false}}
}
function sceneShadows(W,H,sun,enabled){
 if(!shadowState)shadowState=enabled?initShadowMap():{enabled:false,retry:true};
 if(enabled&&shadowState.retry)shadowState=initShadowMap();const s=shadowState;
 if(!enabled||!s.enabled){gl.uniform1f(loc.shadowStrength,0);return}
 let cx=Math.round(camPos[0]/8)*8,cz=Math.round(camPos[2]/8)*8,update=dist({x:cx,z:cz},{x:s.cx,z:s.cz})>8||elapsed-s.last>3.0||elapsed<s.last;
 if(update){
  s.cx=cx;s.cz=cz;s.last=elapsed;let sn=norm(sun),eye=[cx+sn[0]*135,34+sn[1]*135,cz+sn[2]*135];s.vp=mMult(ortho(-80,80,-80,80,.1,300),lookAt(eye,[cx,34,cz]));
  gl.bindFramebuffer(gl.FRAMEBUFFER,s.fbo);gl.viewport(0,0,s.size,s.size);gl.clearColor(1,1,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.useProgram(s.prog);gl.uniformMatrix4fv(s.light,false,s.vp);
  gl.enableVertexAttribArray(s.pos);
  const inLight=frustum15(s.vp);
  for(let group of [tiles,loadedSectors])for(let q of group.values())if((q.large||Math.hypot(q.x-cx,q.z-cz)<225)&&(group!==tiles||inLight(q))){gl.bindBuffer(gl.ARRAY_BUFFER,q.buffer);gl.vertexAttribPointer(s.pos,3,gl.FLOAT,false,36,0);const coarse=group===tiles&&!q.large&&Math.hypot(q.x-cx,q.z-cz)>q.radius+38;gl.drawArrays(gl.TRIANGLES,0,coarse?q.coarse16:q.count)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.enable(gl.BLEND);gl.useProgram(pr);
 }
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.texture);gl.uniform1i(loc.shadowMap,0);gl.uniformMatrix4fv(loc.lightVP,false,s.vp);gl.uniform1f(loc.shadowStrength,.64);
}
function createDetailTexture(size=128,data=maps9(size)){
 // A deterministic seamless fine-grain texture, generated entirely locally.

 const fallback=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fallback);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
 const ext=gl.getExtension?.('EXT_texture_filter_anisotropic');
 if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 gl.activeTexture(gl.TEXTURE0);return tex
}
// Small details that are modeled in the original world rather than painted onto the screen.
function addStreetDetails(){
 for(let x of roads)for(let z of roads){
  if(Math.abs(x)>=240||Math.abs(z)>=240)continue;
  for(let k of [-1,1]){const a=x+k*10.05,b=z+12.5;box(a,.17,b,.92,.69,.92,'#4f605b');box(a,.86,b,1.02,.10,1.02,'#748277');box(a,.91,b,.69,.10,.69,'#2d3d37');}
  box(x+10.3,.17,z-13.6,.42,.85,.47,'#526067');box(x+10.3,1.01,z-13.6,.49,.09,.51,'#7a8584');
  for(let k of [-1,1]){line(x+k*7.7,z+14,x+k*7.7,z+17,.151,.05,'#d8d8ca');}
  box(x-7.1,.161,z-7.5,.72,.025,.65,'#414f54');for(let j=0;j<5;j++)box(x-7.1,.19,z-7.74+j*.11,.62,.014,.038,'#222c33');
  box(x+11.15,.18,z+11.1,.13,3.1,.13,'#5c696a');box(x+11.15,3.17,z+11.1,1.53,.33,.10,'#457665');box(x+11.15,3.24,z+11.03,1.18,.06,.025,'#d5dac5');
 }
}
