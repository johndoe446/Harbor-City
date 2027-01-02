'use strict';
const $=s=>document.getElementById(s), canvas=$('world'), gl=canvas.getContext('webgl',{antialias:!window.matchMedia?.('(pointer:coarse)').matches,alpha:false,powerPreference:'high-performance'});
if(!gl){document.body.insertAdjacentHTML('beforeend','<div class="fail">This game needs a WebGL-capable browser. Try Safari or Chrome on a supported device.</div>');throw Error('WebGL unavailable')}
const V=`${lightingGL10}
attribute vec3 aPos;attribute vec3 aNorm;attribute vec3 aCol;uniform mat4 vp;uniform mat4 lightVP;uniform vec3 eye;uniform vec3 sunlight;varying float glaze27;varying vec3 vCol;varying vec3 raw;varying vec3 world;varying vec3 normal;varying vec4 shadowP;uniform float tick,rain;
void main(){
 vec3 pos=aPos,tint=aCol;
 glaze27=0.;if(aCol.g>=100.){glaze27=(floor(aCol.g)-100.)/63.;tint.g=fract(aCol.g)/.9;}
 if(aCol.r>1.9&&aCol.b<1.01){
  // Frond vertices store bend weight above the ordinary red channel.
  float w=(floor(aCol.r)-2.)*.125;
  tint.r=fract(tint.r);
  float gust=sin(tick*1.48+pos.x*.32+pos.z*.49)+.29*sin(tick*3.7+pos.x*1.8);
  pos.xz+=vec2(.17,.063)*w*gust*(.39+rain*2.5);
 }
 gl_Position=vp*vec4(pos,1.);
 vec3 n=normalize(aNorm);vCol=illuminate10(tint,n,sunlight);raw=tint;
 world=pos;normal=n;shadowP=lightVP*vec4(pos,1.);
}`;
const F=`precision highp float;varying float glaze27;varying vec3 vCol;varying vec3 raw;varying vec3 world;varying vec3 normal;varying vec4 shadowP;uniform vec3 fog;uniform vec3 eye;uniform vec3 sunlight;uniform float rain;uniform float tick;uniform float nightFactor;uniform float shadowStrength;uniform float viewModel;uniform mat4 lightVP; uniform sampler2D shadowMap;uniform sampler2D detailMap;
uniform sampler2D environment9,reflection9;
${quay21}
${facade11}
${pbr12}
uniform vec2 screen9; uniform float mirror9,tier9,flash9;
vec3 environment(vec3 v){
 vec4 m=texture2D(environment9,vec2(atan(v.z,v.x)*.159155+.5,asin(clamp(v.y,-1.,1.))*.31831+.5));
 return m.rgb*m.a*16.;
}
float depthAt(vec2 uv){vec2 p=texture2D(shadowMap,uv).rg;return p.x+p.y/255.;}
float shadow(){vec3 q=shadowP.xyz/max(shadowP.w,.00001)*.5+.5;if(shadowStrength<=.0||q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z<0.||q.z>1.)return 1.;float bias=.0022+.0035*(1.-max(dot(normalize(normal),normalize(sunlight)),0.));float z=q.z-bias;float s=step(z,depthAt(q.xy+vec2(-.0008,-.0008)))+step(z,depthAt(q.xy+vec2(.0008,-.0008)))+step(z,depthAt(q.xy+vec2(-.0008,.0008)))+step(z,depthAt(q.xy+vec2(.0008,.0008)));if(tier9>1.5){for(int i=0;i<8;i++){float a=float(i)*.785398;s+=step(z,depthAt(q.xy+.00185*vec2(cos(a),sin(a))));}s/=3.;}return mix(1.-shadowStrength,1.,s*.25);}
void main(){
 if(raw.b>49.){gl_FragColor=vec4(.018,.024,.042,.46*(1.-smoothstep(.1,1.,raw.r)));return;}
 if(raw.b>39.){gl_FragColor=vec4(marketFinish(raw,world,nightFactor),1.);return;}
 float d=distance(world,eye);
 bool carPaint=raw.r<0.;
 vec3 base=abs(raw);if(raw.b< -1.)base.b-=1.;
 if(tier9<.5){
  vec3 quick=ceiling18(architecture(vCol,raw,nightFactor,d,fog),raw,world)+flash9*vec3(.65,.8,1.);
  float f=smoothstep(42.,164.,d)*(1.-viewModel);
  vec3 graded=mix(quick,fog,f);
  gl_FragColor=vec4(graded*1.04+.009,step(.045,max(base.r,max(base.g,base.b)))*.73+.27);
  return;
 }
 vec3 N=normalize(normal),V=normalize(eye-world),L=normalize(sunlight);
 if(mirror9<-.5&&world.y<.28)discard;
 float horiz=max(N.y,0.),facing=1.-abs(N.y),nearD=1.-smoothstep(33.,117.,d);
 bool building=raw.b>2.;
 if(building)base=mix(vec3(.88,.74,.619),vec3(.41,.59,.68),fract(raw.b));
 if(building&&floor(raw.b)==6.)base=mix(vec3(.75,.82,.78),vec3(.93,.625,.48),fract(raw.b));
 float ground=horiz*step(world.y,.245)*(1.-viewModel)*step(.0,world.y);
 float road=step(.16,raw.r)*step(raw.r,.35)*step(raw.g,raw.r+.075)*ground;
 float pavement=ground*step(.41,raw.r)*step(abs(raw.b-raw.r),.095);
 float turf=step(raw.r*1.08,raw.g)*step(raw.b,raw.g*1.08)*ground;
 float water=step(.0,raw.r)*step(1.45*raw.r,raw.g)*step(1.5*raw.r,raw.b)*step(world.y,-.14)*horiz;
 float glass=building?0.:step(.0,raw.r)*step(.0,raw.g)*step(raw.r*1.2,raw.b)*step(raw.r*1.15,raw.g)*step(raw.r,.46)*step(.70,world.y)*facing*(1.-viewModel);
 float skin=1.-step(0.,raw.g);
 vec2 uv=world.xz*horiz+vec2(world.x+world.z,world.y)*facing;
 vec4 tex=texture2D(detailMap,uv*.49),macro=texture2D(detailMap,uv*.039+.53);
 float grain=(tex.b-.64)*nearD;
 float seam=min(abs(fract(uv.x*.64)-.5),abs(fract(uv.y*.64)-.5));
 float grout=(1.-smoothstep(.003,.022,seam))*pavement*nearD;
 float close26=1.-smoothstep(9.,54.,d);
 vec2 joints26=uv*.18;
 float strip26=floor(joints26.x);
 float rand26=fract(sin(strip26*13.873)*1624.53);
 float trace26=abs(fract(joints26.x)-.25-.43*rand26-.067*(macro.b-.6)-.028*grain-.014*sin(uv.y*1.8));
 float crack=(1.-smoothstep(.0006,.003+d*.00013,trace26))*smoothstep(.51,.69,macro.b)*road*close26;
 float grit26=(texture2D(detailMap,uv*2.79).b-.61)*close26;
 float oil26=road*smoothstep(.67,.86,macro.b+.058*grain);
 base*=1.+grit26*(.72*road+.39*pavement)-.19*oil26;

 float layer=road*(.5+1.18*grain)+pavement*.24+turf*.78+(building?.26:0.);
 base*=1.+layer*(grain*.48+(macro.b-.64)*.35)-.31*grout-.25*crack;
 base*=1.-.26*(1.-smoothstep(.0,1.5,world.y))*facing*(building?1.:0.);
 float wet=clamp(rain*3.26,0.,1.)*min(1.,road+pavement*.65)*smoothstep(.35,.72,macro.b);
 float pool26=wet*smoothstep(.647,.73,macro.b+.028*grain);
 base*=1.-pool26*.13;
 float rip=sin(world.x*.66+world.z*.93+tick*1.5)+sin(world.x*1.44-world.z*.84-tick*.91);
 vec2 pxy=(tex.rg-.5)*(.075+.49*layer)*nearD*(1.-viewModel);
 pxy*=1.-pool26*.93;
 if(carPaint)pxy*=.048;
 if(water>.1)pxy=(texture2D(detailMap,uv*.065+vec2(.031,.008)*tick).rg-.5)*.21+vec2(.041,-.022)*rip;
 if(water>.1){
  vec2 swell=vec2(.71,.69)*cos(dot(world.xz,vec2(.52,.53))+tick*1.14)
             +vec2(-.46,.91)*cos(dot(world.xz,vec2(-1.38,2.73))-tick*1.87)*.52;
  pxy+=swell*(.051+rain*.16)+.087*nearD*(texture2D(detailMap,uv*.35-tick*.021).rg-.5);
 }
 if((pool26+water)>.1&&rain>.16&&d<34.){
  vec2 cell=world.xz*2.8;
  float life=fract(tick*1.88+fract(dot(floor(cell),vec2(.453,.793))));
  vec2 radial=fract(cell)-.5;
  float ring=length(radial)-life*.46;
  pxy+=radial*exp(-ring*ring*380.)*(1.-life)*rain*close26;
 }
 vec3 tangent26=normalize(vec3(1.-abs(N.x),.0001,-N.x*sign(N.z+.0001)));
 N=normalize(N+tangent26*pxy.x+vec3(0.,facing,horiz)*pxy.y);
 float rough=clamp(.69+grain*.59+turf*.14-wet*.55,.16,.97);
 if(carPaint)rough=.23-.15*rain+.035*grain;
 if(glass>.45||water>.2)rough=.14+.12*smoothstep(13.,95.,d);
 if(glaze27>.0)rough=glaze27;
 float metal=carPaint?.48:0.;
 base=mix(base,mix(vec3(.029,.196,.29),vec3(.062,.471,.46),smoothstep(.28,.88,macro.b)),water);
 vec3 diffuse=base*base*(1.-wet*.47);
 vec4 probe=indirect12(world,N);
 if(viewModel>.5)probe=vec4(0.,0.,0.,1.);
 float ao=mix(1.,tex.a,nearD*.39)*(1.-.24*grout);
 vec3 skyLight=fill10*fill10*(.76+.2*N.y)*(.32+.68*probe.w);
 vec3 bounce=probe.rgb*(.24*fill10+.17*key10);
 float sh=shadow();
 if(viewModel<.5&&world.y<.82)sh=min(sh,1.-.82*roadShade16(world));
 float shade26=texture2D(detailMap,world.xz*.0013+tick*vec2(.0024,.0009)).b;
 sh*=1.-(.17+.35*rain)*smoothstep(.62,.8,shade26+.24*rain)*(1.-viewModel);
 vec3 colorLinear=diffuse*ao*(skyLight+bounce);
 colorLinear+=direct12(diffuse,N,L,V,rough,metal)*key10*3.55*sh;
 if(carPaint){
  // Dielectric varnish above the colored metallic base.
  vec3 coat26=direct12(vec3(0.),N,L,V,.145+.085*(1.-close26),0.);
  colorLinear=colorLinear*.96+min(coat26,vec3(1.85))*key10*sh*.78;
 }
 vec3 ref=reflect(-V,N);
 float nv=clamp(dot(N,V),0.,1.);
 float reflectivity=max(max(wet,glass),water);
 if(carPaint||reflectivity>.025){
  vec3 env=environment(ref)*(1.-nightFactor*.85);
  env=mix(env,fog,(1.-smoothstep(0.,.54,abs(ref.y)))*.82);
  if((carPaint||glass>.1)&&d<44.&&mirror9>=0.)env=reflected12(world+N*.4,ref,env,nightFactor);
  if(mirror9>.5&&(water>.2||wet>.01)){
   vec2 offset=vec2(rip*.002,pxy.y*.055)*(water+wet);
   vec3 reflected=texture2D(reflection9,gl_FragCoord.xy/screen9+offset).rgb;
   env=mix(env,reflected,clamp(.81*water+wet*.89,0.,.88));
  }
  vec3 F=fresnel12(mix(vec3(.042),diffuse,metal),nv);
  colorLinear+=min(env*env,vec3(2.2))*F*(carPaint?.78:reflectivity*.82)*(1.-.56*rough);
 }
 colorLinear+=skin*base*vec3(.172,.074,.04)*pow(clamp(dot(-N,L)*.6+.48,0.,1.),2.)*(1.-nightFactor);
 vec3 c=film12(colorLinear*1.16);
 if(raw.b<0.)c=mix(c,base*1.1,nightFactor);
 c=ceiling18(architecture(c,raw,nightFactor,d,fog),raw,world);
 float phase=pow(max(0.,dot(-V,L)),6.);
 float haze=mist12(d,V,eye.y,rain)*(1.-viewModel);
 vec3 scatter=fog+key10*phase*.48;
 if(tier9>1.5&&shadowStrength>.01&&d>5.&&mirror9>=0.&&viewModel<.5){
  float beam=0.;
  for(int i=0;i<8;i++){
   vec3 samplePos=mix(eye,world,(float(i)+.5)*.125);
   vec3 q=(lightVP*vec4(samplePos,1.)).xyz*.5+.5;
   float inside=step(max(abs(q.x-.5),abs(q.y-.5)),.49);
   beam+=inside*step(q.z-.003,depthAt(clamp(q.xy,.001,.999)))*exp(-.042*max(samplePos.y,0.));
  }
  c+=key10*beam*.049*smoothstep(2.,78.,d)*(.2+phase);
 }
 float fogFar=smoothstep(101.,290.,d)*(1.-viewModel);
 c=mix(mix(c,scatter,haze),fog,fogFar);
 c+=flash9*vec3(.65,.8,1.);
 c=sidewalk21(c,world,nightFactor);
 float translucent=1.-step(.045,max(base.r,max(base.g,base.b)));gl_FragColor=vec4(clamp(c,0.,1.),mix(1.,.27,translucent*(1.-viewModel)));
}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,V));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,F));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
const loc={};for(const k of ['aPos','aNorm','aCol'])loc[k]=gl.getAttribLocation(pr,k);for(const k of ['clock18','bounds18','lamps18','sunField16','sunPatch16','center12','bounce12','blocks12','vp','eye','sunlight','fill10','key10','lamps10','fog','rain','tick','nightFactor','lightVP','shadowMap','shadowStrength','viewModel','detailMap'])loc[k]=gl.getUniformLocation(pr,k);
const detailTexture=createDetailTexture();gl.uniform1i(loc.detailMap,1);gl.uniform1f(loc.shadowStrength,0);gl.uniform1f(loc.viewModel,0);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
// Atmosphere: independent gradient sky with sun glow and moving cloud bands.
const skyV=`attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const skyF=`precision highp float;varying vec2 uv;
uniform sampler2D clouds26;
uniform vec3 horizon,zenith,sun,rayX,rayY,rayZ;
uniform float gold,daylight,clouds,time,storm9;uniform sampler2D env;
void main(){
 vec3 dir=normalize(rayZ+(uv.x-.5)*rayX+(uv.y-.5)*rayY);
 float h=max(dir.y,0.),sunD=length(dir-sun),sunset=1.-smoothstep(.18,1.65,sunD);
 float clear=1.-clouds*2.2;
 vec3 rim=mix(horizon,vec3(1.,.36,.38),gold*(1.-sunset)*.64);
 vec3 middle=mix(zenith,vec3(.71,.23,.557),gold*(.7-.25*sunset));
 vec3 c=mix(rim,middle,smoothstep(-.04,.335,h));
 c=mix(c,zenith,smoothstep(.21,.63,h));
 vec2 polar=vec2(fract(atan(dir.z,dir.x)*.159155+.5+time*.00048),.5+asin(min(h,.99999))*.31831);
 vec4 hdr=texture2D(env,polar);
 vec3 hdrC=hdr.rgb*hdr.a*16.;
 vec3 radiance=hdrC/(hdrC+vec3(.6));
 c=mix(c,radiance,.18*daylight*clear*smoothstep(.07,.54,h));
 // Two advected cloud decks projected onto the sky, sampled from packed noise.
 vec2 skyUV=dir.xz/(h+.095)*.104+time*vec2(.0024,.0009);
 vec4 weatherBand=texture2D(clouds26,skyUV);
 float fineCloud=texture2D(clouds26,skyUV*3.17-time*.0013).b;
 float veil=texture2D(clouds26,skyUV*vec2(1.7,6.8)+time*.0021).b;
 float density=weatherBand.b*.68+.24*fineCloud+.08*veil+clouds*.55;
 float wisps=smoothstep(.642,.769,density)*smoothstep(.0,.125,h);
 float sunEdge=clamp(.5+dot(weatherBand.rg-.5,sun.xz)*1.8,0.,1.);
 vec3 silver=mix(vec3(.115,.138,.243),vec3(1.,.985,.957),daylight);
 silver=mix(silver,vec3(1.,.678,.428),gold*.81);
 vec3 baseCloud=mix(zenith*.64,rim,.43);
 c=mix(c,silver,.18*smoothstep(.665,.84,veil)*smoothstep(.05,.6,h));
 c=mix(c,mix(baseCloud,silver,clamp(.53+.62*sunEdge-.91*clouds-.65*smoothstep(.77,.99,density),0.,1.)),wisps);
 c+=silver*.14*wisps*(1.-wisps)*sunset;
 // World-space star field and a diffuse halo around the moon.
 vec2 tile=polar*vec2(1250.,625.);
 float seed=fract(sin(dot(floor(tile),vec2(12.9898,78.233)))*43758.545);
 float star=smoothstep(.994,1.,seed)*(1.-smoothstep(.0,.29,length(fract(tile)-.5)));
 float moon=length(dir+sun);
 c+=(star*.75*smoothstep(.04,.37,h)+vec3(.68,.8,1.)*(1.-smoothstep(.018,.022,moon)+.21*exp(-moon*12.)))*(1.-daylight)*clear;
 float visibility=smoothstep(-.07,.025,sun.y)*clear*(1.-.42*wisps);
 vec3 halo=mix(vec3(.92,.91,.76),vec3(1.,.59,.125),gold);
 c+=visibility*(halo*(.51*exp(-sunD*3.5)+.55*exp(-sunD*16.))+vec3(1.,.965,.77)*(1.-smoothstep(.023,.027,sunD)));
 c+=vec3(.7,.82,1.)*storm9;
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/255.;
 gl_FragColor=vec4(c,1.);
}`;
const skyProgram=gl.createProgram();gl.attachShader(skyProgram,shader(gl.VERTEX_SHADER,skyV));gl.attachShader(skyProgram,shader(gl.FRAGMENT_SHADER,skyF));gl.linkProgram(skyProgram);
if(!gl.getProgramParameter(skyProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(skyProgram));
const skyLoc={a:gl.getAttribLocation(skyProgram,'a')};
for(let k of ['horizon','zenith','sun','gold','clouds','time','rayX','rayY','rayZ','daylight','storm9'])skyLoc[k]=gl.getUniformLocation(skyProgram,k);
const skyBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
function atmosphere(rig,view,projection){
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(skyProgram);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);
 gl.enableVertexAttribArray(skyLoc.a);gl.vertexAttribPointer(skyLoc.a,2,gl.FLOAT,false,0,0);
 function axis(k,i,f){gl.uniform3fv(k,[view[i]*f,view[i+4]*f,view[i+8]*f])}
 axis(skyLoc.rayX,0,2/projection[0]);axis(skyLoc.rayY,1,2/projection[5]);axis(skyLoc.rayZ,2,-1);
 gl.uniform3fv(skyLoc.horizon,rig.horizon);gl.uniform3fv(skyLoc.zenith,rig.top);gl.uniform3fv(skyLoc.sun,rig.sun);
 gl.uniform1f(skyLoc.gold,rig.gold);gl.uniform1f(skyLoc.daylight,rig.daylight);gl.uniform1f(skyLoc.clouds,rig.cloud);
 gl.uniform1f(skyLoc.time,elapsed);gl.uniform1f(skyLoc.storm9,flash9);
 gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.useProgram(pr)
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, PI=Math.PI,TAU=PI*2, dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
let seed=92542;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}const rn=(a,b)=>lerp(a,b,random()), pick=a=>a[Math.floor(random()*a.length)];
const pigments19=new Map();function color(s){if(Array.isArray(s))return s;let cached=pigments19.get(s);if(cached)return cached;const n=parseInt(s.replace('#',''),16);const c=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];if(pigments19.size<1024)pigments19.set(s,c);return c}
const C={road:'#3b454b',paint:'#dad3b9',yellow:'#cfb656',grass:'#65897b',side:'#b2b1a7',sand:'#d1b894',sea:'#3595a5',dark:'#233e46',glass:'#426e7c',roof:'#697a7b',metal:'#4a6268',palm:'#55774d',trunk:'#8a7660'};
const noGpu20=typeof simulationOnly!=="undefined"&&simulationOnly;let vertices=[];function vert(p,n,c){if(noGpu20)return;vertices.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2])}
function tri(a,b,c,n,col){const cc=color(col);vert(a,n,cc);vert(b,n,cc);vert(c,n,cc)}
function quad(a,b,c,d,n,col){tri(a,b,c,n,col);tri(a,c,d,n,col)}
function box(x,y,z,w,h,d,col,a=0){const s=Math.sin(a),c=Math.cos(a);let p=(u,v,t)=>[x+u*c+t*s,y+v,z-u*s+t*c], nx=[c,0,-s],nz=[s,0,c];let A=p(-w/2,0,-d/2),B=p(w/2,0,-d/2),D=p(-w/2,0,d/2),E=p(w/2,0,d/2),F=p(-w/2,h,-d/2),G=p(w/2,h,-d/2),H=p(w/2,h,d/2),I=p(-w/2,h,d/2);
quad(F,G,H,I,[0,1,0],col);quad(A,F,I,D,nx.map(v=>-v),col);quad(B,E,H,G,nx,col);quad(A,B,G,F,nz.map(v=>-v),col);quad(D,I,H,E,nz,col);quad(A,D,E,B,[0,-1,0],col)}
function cone(x,y,z,r1,r2,h,col,n=10){for(let i=0;i<n;i++){let a=i*TAU/n,b=(i+1)*TAU/n, m=(a+b)/2;const p=(r,t,dy)=>[x+Math.cos(t)*r,y+dy,z+Math.sin(t)*r];quad(p(r1,a,0),p(r1,b,0),p(r2,b,h),p(r2,a,h),[Math.cos(m),.18,Math.sin(m)],col);tri([x,y+h,z],p(r2,a,h),p(r2,b,h),[0,1,0],col)}}
function line(x,z,x2,z2,y,w,col){
 const u=x2-x,v=z2-z,k=w*.5/(Math.hypot(u,v)||1),a=v*k,b=-u*k;
 quad([x-a,y+.018,z-b],[x+a,y+.018,z+b],[x2+a,y+.018,z2+b],[x2-a,y+.018,z2-b],[0,1,0],col)
}
const obstacles=[],obstacleGrid=new Map(),OBST_GRID=20,roads=[-240,-160,-80,0,80,160,240];
const landRects=[[-272,-265,590,530],[-475,-235,205,500],[-250,265,520,180],[-225,-445,475,180],[382,-210,225,445],[300,-90,90,20],[300,150,90,20]];
const worldBounds={x0:-480,x1:612,z0:-450,z1:450};
const roadPaths=[],roadNodes=new Map();
function node(x,z){const key=x+','+z;if(!roadNodes.has(key))roadNodes.set(key,{x,z,links:[]});return roadNodes.get(key)}
function connectPath(points,width=16,kind='local'){roadPaths.push({points,width,kind});for(let i=1;i<points.length;i++){let a=node(...points[i-1]),b=node(...points[i]),d=dist(a,b);a.links.push({node:b,d});b.links.push({node:a,d})}}
function roadDistance(x,z,path){let best=Infinity;for(let i=1;i<path.length;i++){let [ax,az]=path[i-1],[bx,bz]=path[i],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);best=Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz))}return best}
function onLand(x,z,r=0){if(Math.abs(x)<271-r&&Math.abs(z)<264-r)return true;if(r){const ground=coastIndex.get(cellCode(x,z))?.ground;
 if(ground)for(const g of ground)if(x-r>=g[0]&&x+r<=g[0]+g[2]&&z-r>=g[1]&&z+r<=g[1]+g[3])return true}
 const inside=(xx,zz)=>regionSurface(xx,zz)||landRects.some(([a,b,w,d])=>xx>=a&&xx<=a+w&&zz>=b&&zz<=b+d);return inside(x,z)&&(!r||inside(x-r,z)&&inside(x+r,z)&&inside(x,z-r)&&inside(x,z+r))}
function nearRoad(x,z,gap=10){return roadPaths.some(r=>roadDistance(x,z,r.points)<r.width/2+gap)}
const districtPins=[{x:0,z:38,name:'CENTRAL CITY'},{x:210,z:50,name:'MARINA'},{x:-385,z:10,name:'CYPRESS COUNTY'},{x:-105,z:360,name:'NORTH POINT'},{x:174,z:375,name:'FREIGHT HARBOR'},{x:-70,z:-365,name:'SOUTHBANK'},{x:490,z:80,name:'PALMETTO ISLE'},{x:535,z:-125,name:'OCEAN DRIVE'}];
const landmarks=[{x:160,z:338,name:'PORT GATE',icon:'P'},{x:-320,z:-160,name:'CYPRESS MOTEL',icon:'M'},{x:-420,z:30,name:'COUNTRY GARAGE',icon:'G'},{x:410,z:160,name:'NORTH CAUSEWAY',icon:'B'},{x:450,z:-160,name:'OCEAN CLUB',icon:'N'},{x:-80,z:-240,name:'SERVICE GARAGE',icon:'G'},{x:560,z:190,name:'LIGHTHOUSE',icon:'L'}];
function groundRect(x,z,w,d,col){box(x+w/2,-.49,z+d/2,w,.5,d,col)}
function drawRoad(points,width=16,kind='local'){connectPath(points,width,kind);for(let i=1;i<points.length;i++){let [x,z]=points[i-1],[bx,bz]=points[i],length=Math.hypot(bx-x,bz-z),a=Math.atan2(bx-x,bz-z),mx=(x+bx)/2,mz=(z+bz)/2;
 box(mx,.015,mz,width+.9,.055,length+1.6,C.side,a);box(mx,.072,mz,width,.052,length+1.3,C.road,a);
 let rx=Math.cos(a),rz=-Math.sin(a),fx=Math.sin(a),fz=Math.cos(a);for(let off of [-width*.44,width*.44])line(x+rx*off,z+rz*off,bx+rx*off,bz+rz*off,.13,.11,C.paint);
 for(let d=1;d<length;d+=7){let e=Math.min(d+3.1,length);line(x+fx*d,z+fz*d,x+fx*e,z+fz*e,.14,.13,C.yellow)}
 if(kind==='bridge'){for(let off of [-width*.51,width*.51]){box(mx+rx*off,.09,mz+rz*off,.20,.68,length+.5,'#7d9495',a);for(let d=3;d<length;d+=13)box(x+fx*d+rx*off,-.4,z+fz*d+rz*off,.35,1.15,.35,'#81989a')}}
 }}
function pine(x,z,h=7){cone(x,0,z,.23,.15,h*.68,'#716957',7);cone(x,h*.24,z,1.85,0,h*.65,'#386852',8);cone(x,h*.48,z,1.35,0,h*.52,'#507b56',8)}
function container(x,z,w,d,col){box(x,.03,z,w,2.65,d,col);box(x,2.65,z,w+.13,.12,d+.13,'#293e45');obstacles.push({x,z,w,d});for(let i=-d/2+.6;i<d/2;i+=1.4){box(x-w/2-.025,.2,z+i,.055,2.2,.09,'#31494d');box(x+w/2+.025,.2,z+i,.055,2.2,.09,'#31494d')}}
function boat(x,z,a=0){box(x,-.22,z,3.8,.6,9,'#e0ded0',a);box(x,.38,z,2.4,.45,5.5,'#b5c9c4',a);box(x,.83,z,1.7,.75,2.2,'#527d87',a);box(x,1.58,z,1.85,.15,2.5,'#e0ded0',a)}
function parking(x,z,w,d){box(x,.12,z,w,.08,d,'#5a6466');for(let i=-w/2+3;i<w/2-1;i+=3.2){line(x+i,z-d/2+1,x+i,z-d/2+8,.22,.11,C.paint);line(x+i,z+d/2-1,x+i,z+d/2-8,.22,.11,C.paint)}}
function expandWorld(){
 groundRect(-475,-235,205,500,'#648570');groundRect(-250,265,520,180,'#82968c');groundRect(-225,-445,475,180,'#789386');groundRect(382,-210,225,445,'#a6bdb1');
 groundRect(585,-210,22,445,C.sand);groundRect(382,-210,13,445,C.sand);groundRect(300,-90,90,20,'#7e8d91');groundRect(300,150,90,20,'#7e8d91');
 // A network of winding county roads, port approaches, an island loop, and two causeways.
 drawRoad([[-240,-160],[-320,-160],[-398,-100],[-420,30],[-386,145],[-320,160],[-240,160]],17,'highway');
 drawRoad([[-420,30],[-455,103],[-450,204],[-365,240],[-240,240]],12);
 drawRoad([[-240,240],[-190,340],[-110,405],[0,390],[80,345],[160,338],[240,240]],19,'highway');
 drawRoad([[0,240],[0,390]],16);drawRoad([[160,240],[160,338],[160,410],[240,410]],17);
 drawRoad([[-160,-240],[-160,-324],[-70,-365],[55,-390],[160,-345],[240,-240]],18,'highway');
 drawRoad([[-80,-240],[-80,-300],[-70,-365]],13);drawRoad([[80,-240],[80,-315],[160,-345]],13);
 drawRoad([[240,-80],[300,-80],[390,-80],[410,-80]],19,'bridge');
 drawRoad([[240,160],[300,160],[390,160],[410,160]],19,'bridge');
 drawRoad([[410,-80],[450,-160],[535,-125],[570,-40],[570,75],[535,160],[410,160],[402,65],[410,-80]],17,'highway');
 drawRoad([[402,65],[475,65],[570,75]],13);drawRoad([[410,-80],[480,-38],[570,-40]],13);
 // Port: large warehouses, striped loading yard, cargo stacks and working cranes.
 parking(105,373,54,58);building(55,405,45,28,10,'#8d9f9f','warehouse');building(214,374,32,38,13,'#87999b','warehouse');
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)container(225+i*6,286+j*12,5,10,pick(['#b16b50','#618d94','#c2a15d','#5b746e']));
 for(let i=0;i<3;i++){let z=293+i*53;box(273,.05,z,32,.18,9,'#a5a99f');box(263,.25,z,.9,22,.9,'#d4ad66');box(278,.25,z,.9,22,.9,'#d4ad66');box(270.5,21,z,31,1.1,1.1,'#d4ad66');box(282,8,z,.15,12,.15,'#303f43');boat(303,z+10,PI/2)}
 building(-160,390,30,22,11,'#c5c2ad','shop');parking(-133,350,34,28);
 // Country: low buildings, a roadside motel, service garage, pine woods and fenced farms.
 building(-343,-190,39,20,6,'#d7baa1','shop');parking(-343,-175,42,12);
 building(-438,25,19,22,6,'#bca98e','shop');building(-390,195,25,19,6,'#abbbb1','house');
 for(let i=0;i<115;i++){let x=rn(-468,-278),z=rn(-235,260);if(!stationReserve(x,z)&&!nearRoad(x,z,5)&&!obstacles.some(o=>Math.abs(x-o.x)<o.w/2+4&&Math.abs(z-o.z)<o.d/2+4)){pine(x,z,rn(3.5,8));if(i%7===0)box(x,.015,z,2,.08,2,'#507260')}}
 for(let z=-210;z<-112;z+=7)line(-460,z,-426,z,.03,.32,'#6e7e55');
 // Southbank: suburban houses, green space, service stations and a broad park.
 for(let i=0;i<12;i++){let x=-195+i*34,z=-285-(i%2)*22;if(!stationReserve(x,z)&&!nearRoad(x,z,13))building(x,z,17,16,rn(4.5,8),'#b7c3b5','house')}
 // Small campground, an ornamental lake and roadside gas canopy on the outskirts.
 box(-9,.01,-422,45,.06,25,'#507d83');box(-9,.075,-422,38,.02,20,'#3e777e');for(let i=0;i<5;i++)palm(-30+i*10,-405,rn(4,5));

 for(let i=0;i<22;i++){let x=rn(-216,235),z=rn(-438,-275);if(!stationReserve(x,z)&&!nearRoad(x,z,9)&&!obstacles.some(o=>Math.abs(x-o.x)<o.w/2+3&&Math.abs(z-o.z)<o.d/2+3))palm(x,z,rn(4,8))}
 // Palmetto Isle: upscale beach hotels, Ocean Club, public plazas and a lighthouse.
 for(let [x,z,w,d,h,col] of [[475,-116,27,24,18,'#e1d2b6'],[519,-60,28,22,23,'#c8dad7'],[500,110,30,24,20,'#afc9c7'],[454,125,25,27,11,'#e0b99d'],[540,112,23,22,13,'#d7c1a5'],[450,-30,24,22,10,'#d6a993'],[489,20,26,24,9,'#bdc5b6']])if(!stationReserve(x,z)&&!nearRoad(x,z,Math.min(w,d)/2))building(x,z,w,d,h,col,'shop');
 building(475,-186,29,20,8,'#685c79','shop');box(475,3.3,-196.08,18,.38,.12,lampColor10('#f3a8b2'));box(475,4,-196.09,12,.13,.12,lampColor10('#85e1dd'));parking(516,-186,35,20);
 cone(560,.05,190,3.3,1.9,17,'#e9e1ce',16);cone(560,12,190,2.3,2.2,2.6,'#b85448',16);cone(560,17,190,2.45,2.45,2.4,'#436575',16);cone(560,19.4,190,2.7,0,2.8,'#b85448',16);obstacles.push({x:560,z:190,w:6.6,d:6.6});
 for(let z=-195;z<225;z+=13){palm(590,z,rn(4.8,7));if(z%3===0){let x=599;box(x,.04,z,2.8,.10,3.2,'#e6c9a0');cone(x,.06,z,.07,.07,2,'#d4c7ae',6);cone(x,1.9,z,1.7,0,.6,pick(['#db8b83','#6fabae','#e5c36f']),10)}}
 for(let i=0;i<9;i++)boat(350+i%3*10,-190+Math.floor(i/3)*152,rn(-.1,.1));
}

const streetLamps=[];function lamp(x,z){streetLamps.push({x,z});box(x,0,z,.16,5.2,.16,'#394b50');box(x,5.1,z+.65,.14,.14,1.45,'#394b50');box(x,4.98,z+1.25,.42,.14,.65,lampColor10('#ffdc8f'))}
function building(x,z,w,d,h,col,style){const y=.16;obstacles.push({x,z,w,d,h,col});elevation11(x,z,w,d,h+.16,col,style);box(x,y+h,z,w+.4,.32,d+.4,C.roof);box(x,y+h+.32,z,w*.32,1.15,d*.32,'#8d9c98');if(h>12){for(let k of [-1,1]){box(x,y+h+.32,z+k*(d*.5-.14),w+.35,.36,.20,'#7e9293');box(x+k*(w*.5-.14),y+h+.32,z,.20,.36,d,'#7e9293')}for(let k of [-.33,.33]){box(x+k*w,y+3.6,z-d*.5-.08,.12,h-3.6,.18,'#9ba9aa');box(x+k*w,y+3.6,z+d*.5+.08,.12,h-3.6,.18,'#9ba9aa')}}
 box(x,.12,z,w+.36,.24,d+.36,'#758580');for(let fy=3.5;fy<h-1;fy+=6.4){box(x,fy,z-d/2-.015,w+.12,.12,.14,'#9bada8');box(x,fy,z+d/2+.015,w+.12,.12,.14,'#9bada8')}
 if(style==='shop'){
 const tint=lampColor10(['#fc3676','#24f2e9','#ffa441','#a868ff'][Math.abs(Math.floor(x+z*3))%4]);
 shopLights10.push({x,y:2.95,z:z-d/2-1.57,r:w*.29,tint:tint.map(Math.abs)});
 box(x,2.86,z-d/2-1.48,w*.54,.16,.1,tint);box(x-w*.32,.12,z-d/2-1.05,.45,.9,.45,'#4d7770')}
 
// Preserve the original world seed for story spawns, roads and props.
for(let fy=1.9;fy<h-1;fy+=3.2){
 for(let k=-w/2+1.25;k<w/2-1;k+=3.3)random();
 for(let k=-d/2+1.3;k<d/2-1;k+=3.4)random()
}
frontage12(x,z,w,d,h,style);
if(style!=='tower'){box(x,.15,z-d/2-.07,2.4,2.8,.13,'#243e47');box(x,2.8,z-d/2-.7,w*.66,.18,1.5,style==='shop'?'#e5a26b':'#a6b3ae');}
else{box(x,.15,z-d/2-.09,w*.47,3.4,.2,'#29434c');box(x,3.6,z-d/2-.7,w*.7,.25,1.6,'#d1d3c5')}
}
function buildWorld(){vertices=[];box(0,-.5,0,544,.5,530,C.grass);box(288,-.48,0,60,.49,540,C.sand);box(65,-.8,0,1500,.35,1080,C.sea);box(264,-.15,0,7,.2,520,'#b0b9ab');
for(let x of roads)connectPath(roads.map(z=>[x,z]),18,'avenue');for(let z of roads)connectPath(roads.map(x=>[x,z]),18,'avenue');
avenues26();
for(let i=0;i<6;i++)for(let j=0;j<6;j++){let x=roads[i]+40,z=roads[j]+40;box(x,0,z,57,.12,57,'#9dafa0');if((i===5&&j===2)||(i===2&&j===3)){box(x,.12,z,54,.1,54,'#7ca18a');for(let k=0;k<12;k++)palm(x+rn(-22,22),z+rn(-22,22),rn(4.5,7));box(x,.27,z,13,.18,13,'#d8cbb4');cone(x,.45,z,4,4,.5,'#9baaa3');cone(x,.95,z,3.7,3.7,.12,'#4f9aaa');continue}
if(i===0&&j===1){parking(x,z,51,50);building(x-13,z,22,26,7,'#c0b49e','shop');continue}
cityBlock17(i,j,x,z)}
for(let z=-245;z<250;z+=15)palm(268,z,rn(5,8));
for(let z=-205;z<=205;z+=55){box(277,.12,z,22,.16,5,'#a49179');box(294,.12,z,25,.15,4,'#a49179');for(let i=0;i<5;i++)box(284+i*4,-.15,z-2,.3,1.2,.3,'#6e776f')}
for(let i=0;i<45;i++){let x=rn(280,312),z=rn(-250,250);if(i%3===0){box(x,.05,z,1.6,.12,3.1,pick(['#f4dc94','#e98e78','#a5d5c9']));cone(x,.07,z,.07,.07,2,'#d8d0b9',6);cone(x,1.9,z,1.5,0,.6,pick(['#d57c6f','#6aaba6','#e1c788']),10)}}
for(let i=0;i<260;i++){let x=rn(320,690),z=rn(-460,460);if(!onLand(x,z))line(x,z,x+rn(1,7),z,-.32,.12,'#79bec3')}expandWorld();drawRegionalWorld();drawProductionWorld();addStreetDetails();drawInteriors();
}
function mMult(a,b){let out=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let sum=0;for(let k=0;k<4;k++)sum+=a[k*4+j]*b[i*4+k];out[i*4+j]=sum}return out}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>{let n=Math.hypot(...a)||1;return a.map(v=>v/n)};
function lookAt(e,t){let z=norm(e.map((v,i)=>v-t[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function perspective(fov,ratio,n,f){let s=1/Math.tan(fov/2);return new Float32Array([s/ratio,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
buildWorld();buildObstacleIndex();initStreet13();const tiles=noGpu20?new Map():cityCells15(vertices),dynamicBuf=gl.createBuffer();vertices=[];
let people=[],cars=[],cops=[],shots=[],wallet=350,heat=0,witness=0,elapsed=0,day=17.33,weather='CLEAR',missionIndex=0,missionStage=0,escort=true,active=0,paused=true,playing=false,modalMode='',dead=false,paintChoice=0;
const chars=[{name:'Kai Mercer',x:3,z:24,a:0,skin:'#b07e5d',shirt:'#e0d9c3',pants:'#263c4b',hair:'#231e20',health:100,car:null,step:0},{name:'Nina Vale',x:5,z:21,a:0,skin:'#9e6248',shirt:'#457b78',pants:'#192a3a',hair:'#31252b',health:100,car:null,step:0}];
let p=chars[active],camYaw=0,camPitch=.14,camPos=[0,4,12],yawTouched=0,velocity=0;
const npcColors=['#e6b85d','#d1c0b0','#568b8b','#a5b6d1','#b57173','#617458','#cab896'];const carColors=['#3c7788','#b2493c','#c9c3a8','#4f5660','#e1a146','#e4e9e6','#8d6584'];
function spawnCar(x,z,a,color,kind='sedan',ai=false){let q={x,z,a,col:color,kind,ai,speed:0,fuel:100,damage:0,owner:null,axis:Math.abs(Math.sin(a))>.5?'x':'z'};assignModel(q);cars.push(q);indexBody(q);return q}
spawnCar(3.9,28,0,'#b05049','coupe');spawnCar(-5,16,PI,'#bfc9c4','truck');
for(let i=0;i<42;i++){let axis=i%2===0,lane=pick(roads.slice(1,-1)),sign=random()<.5?1:-1,offset=sign*4.2,pos=rn(-239,239),a=axis?(sign>0?0:PI):(sign>0?PI/2:-PI/2);let q=spawnCar(axis?lane+offset:pos,axis?pos:lane-offset,a,pick(carColors),pick(['sedan','coupe','truck']),true);q.speed=rn(5,10)}
for(let i=0;i<62;i++){let x=pick(roads.slice(1,-1))+(random()<.5?-11.3:11.3),z=rn(-239,239);people.push({x,z,a:random()<.5?0:PI,shirt:pick(npcColors),pants:pick(['#303c43','#544d45','#9e9889']),skin:pick(['#e3b58c','#97694e','#c18564','#e2c5a9','#775041']),hair:pick(['#211c1a','#7f5034','#ac9066']),step:rn(0,4),speed:rn(1,2),panic:0})}
const extraRoutes=roadPaths.filter(r=>r.kind==='highway'&&r.points.some(([x,z])=>Math.abs(x)>280||Math.abs(z)>280));
for(let j=0;j<extraRoutes.length;j++){let path=extraRoutes[j].points;for(let k=0;k<3;k++){let idx=(k*2+1)%path.length,[x,z]=path[idx],[nx,nz]=path[(idx+1)%path.length],a=Math.atan2(nx-x,nz-z),q=spawnCar(x+Math.cos(a)*3,z-Math.sin(a)*3,a,pick(carColors),k===1?'truck':'sedan',true);q.speed=6;q.cruise=9;q.traffic={path:path.concat(path.slice(1,-1).reverse()),idx:(idx+1)%path.length}}}
for(const [x,z,a] of [[-320,-166,PI/2],[-420,36,0],[-70,-360,PI/2],[160,330,0],[410,166,0],[453,-164,PI/2],[540,158,PI/2],[570,30,0]])spawnCar(x,z,a,pick(carColors),'coupe');
for(let i=0;i<24;i++){let r=i%2?extraRoutes[0]:extraRoutes[extraRoutes.length-1],pt=pick(r.points),x=pt[0]+rn(-7,7),z=pt[1]+rn(-7,7);if(blocked(x,z))continue;people.push({x,z,a:rn(0,TAU),shirt:pick(npcColors),pants:pick(['#323f41','#6e675c','#c9b8a5']),skin:pick(['#e3b58c','#97694e','#c18564']),hair:'#392d28',step:rn(0,4),speed:rn(1,1.6),panic:0})}
const story=[
 {title:'A Job on the Water',district:'Central City',x:0,z:80,pay:650,brief:[['Nina','Mara needs a driver at the harbor. One delivery, in and out.'],['Kai','Money first. No surprises.'],['Nina','Then let’s get moving. The port is north of the city.']],steps:[
 {x:160,z:338,type:'drive',text:'Drive to the freight harbor.'},{x:160,z:410,type:'pickup',text:'On foot: collect the sealed crate at the port gate.',dialogue:[['Mara','Take this crate across the north causeway. Do not open it.'],['Kai','You really know how to make a delivery sound suspicious.']]},{x:410,z:160,type:'drive',text:'Deliver the crate to the island rendezvous.'}],end:[['Nina','First job done. Not bad for one night.'],['Kai','And that’s just the beginning.']]},
 {title:'Keys to the City',district:'Cypress County',x:-320,z:-160,pay:1150,brief:[['Mara','A collector has abandoned a coupe out in Cypress. Get it to the garage.'],['Kai','And if someone wants it back?'],['Mara','Make sure you finish the job in one piece.']],steps:[
 {x:-420,z:30,type:'recover',text:'Find and enter the marked blue coupe.'},{x:-80,z:-240,type:'drive',text:'Get the recovered car to the Southbank garage.',requireMissionCar:true,heat:2},{x:-80,z:-240,type:'escape',text:'Lose the police before completing the handoff.'}],end:[['Mara','Clean work. The coupe is ours.'],['Nina','Ours? We’re just getting paid. Remember that.']]},
 {title:'Neon Run',district:'Palmetto Isle',x:450,z:-160,pay:1400,brief:[['Nina','They’re running a private time trial along Ocean Drive.'],['Kai','Finally, something that sounds fun.'],['Nina','Three checkpoints. Keep the car in one piece and beat the clock.']],steps:[
 {x:570,z:-40,type:'drive',text:'Checkpoint 1 — Ocean Drive.',timer:90},{x:570,z:75,type:'drive',text:'Checkpoint 2 — Beach Boulevard.',timer:45},{x:410,z:160,type:'drive',text:'Cross the final checkpoint at North Causeway.',timer:75}],end:[['Kai','That was a hell of a run.'],['Nina','We won. Let’s go before someone asks for a rematch.']]},
 {title:'Crossing the Line',district:'Freight Harbor',x:160,z:338,pay:2100,brief:[['Mara','There’s trouble at the freight yard. Someone is looking for our shipment.'],['Kai','So we move it before they find it.'],['Nina','I know a quiet place in the county. We need to get there.']],steps:[
 {x:240,z:410,type:'pickup',text:'On foot: recover the shipment manifest.',dialogue:[['Nina','I found the manifest. Someone has been tracking every delivery.'],['Kai','Take the back roads. We’re leaving.']]},{x:160,z:345,type:'drive',text:'Leave the freight harbor.',heat:3},{x:-386,z:145,type:'escape',text:'Lose the search patrol and reach the county safehouse.'}],end:[['Nina','We’re clear. For now.'],['Kai','Someone set us up. We need answers.']]},
 {title:'Before Sunrise',district:'Cypress County',x:-420,z:30,pay:3000,brief:[['Nina','Mara called. She’s waiting at the lighthouse with proof of who betrayed us.'],['Kai','Then we get to the island. Together.'],['Nina','One last ride before sunrise.']],steps:[
 {x:-240,z:160,type:'drive',text:'Head back toward Central City.'},{x:240,z:160,type:'drive',text:'Reach the north causeway.',heat:3},{x:410,z:160,type:'drive',text:'Cross the causeway onto Palmetto Isle.'},{x:535,z:160,type:'escape',text:'Shake the patrol and reach the lighthouse road.'}],end:[['Mara','The evidence is yours. Nobody is pulling our strings anymore.'],['Kai','No more running errands. We make our own rules now.'],['Nina','Harbor City. Our city.']] }
];
const finished=()=>missionIndex>=story.length;
let scene=null,sceneSerial=0,missionCar=null,deadline=0,missionTimer=0,gpsWaypoint=null,lastObjectiveNotice=-10,routeCache=null,routeStamp=-10;
function job(){return story[missionIndex]||{title:'Free Roam',district:'Harbor City',pay:0,x:p.x,z:p.z,steps:[]}}
function step(){return missionStage>0?job().steps[missionStage-1]:null}
function target(){if(finished())return null;let t=step()||job();return t.type==='recover'&&missionCar?missionCar:t}
function goal(){if(online19)return gpsWaypoint||crewGoal19();return interior?null:gpsWaypoint||shiftGoal19()||sideTarget()||target()}
function missionText(){if(interior)return 'Explore the interior · Walk to counter or exit.';if(finished())return 'The story is complete. Explore the entire city.';if(!missionStage)return 'Meet your contact in '+job().district+'.';return step()?.text||'Mission complete.'}
function sceneCast(at,lines){const a={x:at.x,z:at.z},names=['Kai','Nina','Mara'];let spots=[{x:a.x-1.15,z:a.z},{x:a.x+1.15,z:a.z},{x:a.x,z:a.z+1.85}];let cast=spots.map((q,i)=>({...q,...(i===0?{...chars[0]}:i===1?{...chars[1]}:{name:'Mara',shirt:'#7e615d',pants:'#293739',skin:'#ba8668',hair:'#252929'}),...q,car:null,a:i===0?.95:i===1?-.95:PI,step:0,alias:names[i]}));return cast.filter(q=>lines.some(d=>d[0]===q.alias)||q.alias==='Kai'||q.alias==='Nina')}
function beginScene(title,lines,at,done){if(scene)return;scene={id:++sceneSerial,title,lines,at:{x:at.x,z:at.z},cast:sceneCast(at,lines),beat:0,t:0,done};paused=true;keys={};stick={x:0,y:0};$('game').classList.add('cinematic');$('cutscene').classList.remove('hidden');updateSceneUI()}
function updateSceneUI(){if(!scene)return;let [speaker,line]=scene.lines[scene.beat];$('sceneTitle').textContent=scene.title;$('sceneSpeaker').textContent=speaker.toUpperCase();$('sceneText').textContent=line;$('sceneProgress').textContent=(scene.beat+1)+' / '+scene.lines.length;playSceneVoice()}
function advanceScene(){if(!scene)return;scene.beat++;scene.t=0;if(scene.beat>=scene.lines.length){endScene();return}updateSceneUI()}
function endScene(){if(!scene)return;sceneVoice?.pause();let done=scene.done;scene=null;$('cutscene').classList.add('hidden');$('game').classList.remove('cinematic');paused=!playing;keys={};stick={x:0,y:0};camYaw=p.a;camPos=[p.x-Math.sin(camYaw)*6,4,p.z-Math.cos(camYaw)*6];if(done)done()}
function runScene(dt){if(!scene)return;scene.t+=dt;let line=scene.lines[scene.beat][1],duration=scene.title==='Crosswind'&&scene.beat===0?17.3:clamp(2.7+line.length*.047,3.5,6.8);if(scene.t>=duration)advanceScene()}
function sceneCamera(){let a=scene.at,actor=scene.cast.find(q=>q.alias===scene.lines[scene.beat][0])||scene.cast[0];let turn=scene.beat%2===0?1:-1,walk=Math.min(1,scene.t/5);return {eye:[a.x+turn*(5.4-walk*.65),2.7+walk*.12,a.z-5.4+scene.beat*.18],look:[actor.x*.5+a.x*.5,1.22,actor.z*.5+a.z*.5]}}
function startObjective(){let t=step();if(!t)return;deadline=t.timer?elapsed+t.timer:0;missionTimer=t.timer||0;
 if(t.heat){kickPolice(t.heat);witness=elapsed;notify('Police alert · Complete your objective')}
 if(t.type==='recover'){let old=cars.find(c=>!c.owner&&!c.ai&&!c.blockade&&dist(c,t)<2);missionCar=old||spawnCar(t.x,t.z,0,'#3579ad','coupe');missionCar.mission=true;
 if(job().style==='recover'&&!old)assignModel(missionCar,missionIndex===28?65:(missionIndex*11)%150)}
 routeCache=null;gpsWaypoint=null;
}
function missionStart(){launch9(job())}
function completeMission(){let j=job(),t=step()||j;beginScene(j.title+' · Complete',j.end,t,()=>{wallet+=j.pay;reputation+=75;missionIndex++;missionStage=0;if(missionCar)missionCar.mission=false;missionCar=null;deadline=0;gpsWaypoint=null;routeCache=null;notify(finished()?'Story complete · Harbor City is yours':'Mission complete · +$'+j.pay);save(true);if(j.choice)openPanel('branch')})}
function nextObjective(){let t=step(),move=()=>{if(missionStage>=job().steps.length){completeMission();return}missionStage++;startObjective();notify(step().text)};
 if(t?.dialogue)beginScene(job().title,t.dialogue,t,move);else move()}
function restartObjective(){let j=job();if(missionCar){missionCar.mission=false;if(!missionCar.owner)cars=cars.filter(c=>c!==missionCar);missionCar=null}missionStage=0;deadline=0;clearPolice(true);gpsWaypoint=null;routeCache=null;notify('Mission failed · Return to contact: '+j.title)}
function missionUpdate(){if(interior||finished()||scene||sideJob)return;if(missionIndex===6&&!gen.choice){openPanel('branch');return}if(!missionStage){if(dist(p,job())<8)missionStart();return}let t=step();if(!t)return;if(deadline&&elapsed>deadline){restartObjective();return}
 if(t.type==='duo'&&(!escort||dist(chars[1-active],t)>14))return;
 if(t.type==='recover'){if(p.car===missionCar)nextObjective();return}
 if(t.type==='escape'){if(heat>0)return;if(dist(p,t)<13)nextObjective();return}
 let r=t.type==='drive'?13:7;if(dist(p,t)>=r)return;
 if(t.type==='pickup'&&p.car){if(elapsed-lastObjectiveNotice>3){notify('Exit the vehicle to collect the shipment');lastObjectiveNotice=elapsed}return}
 if(t.type==='drive'&&(!p.car||(t.requireMissionCar&&p.car!==missionCar))){if(elapsed-lastObjectiveNotice>3){notify(t.requireMissionCar?'Bring the marked coupe':'You need a vehicle');lastObjectiveNotice=elapsed}return}
 nextObjective();
}
function buildObstacleIndex(){
 for(let o of obstacles){let x0=Math.floor((o.x-o.w/2-2)/OBST_GRID),x1=Math.floor((o.x+o.w/2+2)/OBST_GRID),z0=Math.floor((o.z-o.d/2-2)/OBST_GRID),z1=Math.floor((o.z+o.d/2+2)/OBST_GRID);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){let k=x*2048+z;if(!obstacleGrid.has(k))obstacleGrid.set(k,[]);obstacleGrid.get(k).push(o)}}
}
function blocked(x,z,r=.45,walk=false){if(!onLand(x,z,r)||wild18(x,z,r))return true;let obs=r>2||!obstacleGrid.size?obstacles:obstacleGrid.get(Math.floor(x/OBST_GRID)*2048+Math.floor(z/OBST_GRID))||[];for(let o of obs)if(Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r&&(!walk||!o.width18||obstacle18(o,x,z,r)))return true;return false}
// Solid bodies use a vehicle-shaped oriented box or a pedestrian circle.
const PERSON_RADIUS=.38;
function dims(q){let m=modelFor(q);if(m)return [m.w*.54,m.l*.512];return q.kind==='truck'?[1.18,2.57]:[1.06,2.34]}
function basis(a){return [[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]]}
function circleBox(cx,cz,car,x,z,a){const [hw,hl]=dims(car),[[rx,rz],[fx,fz]]=basis(a),dx=cx-x,dz=cz-z;
 const u=dx*rx+dz*rz,v=dx*fx+dz*fz,du=Math.max(Math.abs(u)-hw,0),dv=Math.max(Math.abs(v)-hl,0);
 if(du===0&&dv===0)return PERSON_RADIUS+Math.min(hw-Math.abs(u),hl-Math.abs(v));
 return PERSON_RADIUS-Math.hypot(du,dv);
}
function contactDepth(q,o,x=q.x,z=q.z,a=q.a){
 if(q.kind&&o.kind){if(Math.hypot(x-o.x,z-o.z)>6)return -1;const qa=basis(a),oa=basis(o.a),qd=dims(q),od=dims(o),dx=o.x-x,dz=o.z-z;let depth=Infinity;
 for(const axis of [...qa,...oa]){const proj=([u,v])=>u*axis[0]+v*axis[1],r=qd[0]*Math.abs(proj(qa[0]))+qd[1]*Math.abs(proj(qa[1])),t=od[0]*Math.abs(proj(oa[0]))+od[1]*Math.abs(proj(oa[1]));depth=Math.min(depth,r+t-Math.abs(dx*axis[0]+dz*axis[1]));if(depth<=0)return depth}return depth}
 if(q.kind)return circleBox(o.x,o.z,q,x,z,a);
 if(o.kind)return circleBox(x,z,o,o.x,o.z,o.a);
 return PERSON_RADIUS*2-Math.hypot(x-o.x,z-o.z);
}
function solidBodies(q){return [...cars,...cops,...people,...chars].filter(o=>o!==q&&!o.car)}
function worldSolid(q,x,z,a=q.a){if(!q.kind)return blocked(x,z,PERSON_RADIUS,!!q.trip||chars.includes(q));
 if(q.kind==='boat'){for(let side of [-1,1])for(let t of [-2.8,0,2.8])if(!tide9(x+Math.sin(a)*t+side*Math.cos(a)*1.15,z+Math.cos(a)*t-side*Math.sin(a)*1.15))return true;return false}const [w,l]=dims(q),[[rx,rz],[fx,fz]]=basis(a);
 for(const u of [-w,w])for(const v of [-l,l])if(blocked(x+u*rx+v*fx,z+u*rz+v*fz,.18))return true;
 return blocked(x,z,.2);
}
function bodyBlock(q,x,z,a=q.a){if(worldSolid(q,x,z,a))return 'world';for(const o of nearbyBodies(q,x,z,7)){if(Math.abs(x-o.x)>6||Math.abs(z-o.z)>6)continue;let next=contactDepth(q,o,x,z,a);if(next>.002&&next>=contactDepth(q,o)-.001)return o;}return null}
function impact(q,o,dx=0,dz=0){if(!q.kind)return;
 const vel=v=>v?.kind?[Math.sin(v.a)*(v.speed||0),Math.cos(v.a)*(v.speed||0)]:[0,0],a=vel(q),b=vel(o);
 let nx=o==='world'?dx:o.x-q.x,nz=o==='world'?dz:o.z-q.z;
 const length=Math.hypot(nx,nz)||1;nx/=length;nz/=length;
 const severity=Math.max(0,(a[0]-b[0])*nx+(a[1]-b[1])*nz);
 if(severity<.7){q.speed*=.5;return}
 if(q.ai)q.speed=0;else q.speed*=o==='world'?-.18:-.11;
 if(o?.kind&&o.ai)o.speed*=.3;
 if(elapsed-(q.hitAt??-10)<.45)return;q.hitAt=elapsed;oneShot14(q,'crash',Math.min(1.3,severity*.09));
 if(severity>2.2){damage22(q,zone22(q,nx,nz),severity);if(o?.kind){damage22(o,zone22(o,-nx,-nz),severity*.82);o.hitAt=elapsed;}
 const driver=q.owner,otherDriver=o?.owner;if(driver)driver.health=clamp(driver.health-severity*.27,0,100);if(otherDriver)otherDriver.health=clamp(otherDriver.health-severity*.15,0,100);
 if(o!=='world'&&!o?.kind){o.panic=5;if(o.health===undefined&&severity>6){o.stumble=clamp(severity*.22,1,4);fall9(o,q.a+(q.speed<0?PI:0),severity)}if(o.health!==undefined)o.health=clamp(o.health-severity*1.1,0,100);const a=angle(q,o),push=Math.min(1.1,severity*.07);moveEntity(o,Math.sin(a)*push,Math.cos(a)*push);if(driver===p&&elapsed-witness>4)crime(.6)}
 if(driver===p&&o?.kind&&elapsed-witness>4)crime(.35);
 if(driver===p&&severity>6)notify('Collision · vehicle damaged');
 }}
function moveEntity(q,dx,dz,r=.4){let hit=null,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.28));dx/=steps;dz/=steps;
 for(let i=0;i<steps;i++){const nx=q.x+dx,nz=q.z+dz,o=bodyBlock(q,nx,nz);
  if(!o){q.x=nx;q.z=nz;indexBody(q);continue}hit=o;
  if(q.kind){impact(q,o,dx,dz);break}
  // Pedestrians slide along solid objects instead of walking through them.
  if(dx&&!bodyBlock(q,nx,q.z))q.x=nx;
  if(dz&&!bodyBlock(q,q.x,nz))q.z=nz;indexBody(q);
 }
 return !hit;
}
function leaveCar(person,car){let [[rx,rz],[fx,fz]]=basis(car.a),[w,l]=dims(car);
 for(const [u,v] of [[w+.65,0],[-w-.65,0],[w+.85,1],[-w-.85,-1],[0,-l-.65],[0,l+.65]]){
  const x=car.x+u*rx+v*fx,z=car.z+u*rz+v*fz;if(worldSolid(person,x,z)||solidBodies(person).some(o=>contactDepth(person,o,x,z,car.a)>.001))continue;
  person.car=null;person.x=x;person.z=z;person.a=car.a;indexBody(person);return true;
 }return false;
}
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');toastUntil=elapsed+3.4}let toastUntil=0;
function crime(amount){recordIncident(amount)}
function nearestCar(){let q=null,d=5;for(let c of cars){let k=dist(c,p);if(k<d&&!c.owner&&!c.blockade){q=c;d=k}}return q}
function enterExit(){if(!playing||paused||dead)return;if(interior){roomInteract();return}if(use18())return;if(p.car){let old=p.car;if(old.kind==='boat')return dock9(old);if(!leaveCar(p,old)){notify('No room to exit');return}old.owner=null;old.ai=false;old.speed=0;oneShot14(old,'latch');let buddy=chars[1-active];if(buddy.car===old){if(!leaveCar(buddy,old))old.owner=buddy}notify('On foot');return}let q=nearestCar();if(!q){notify('Get closer to a vehicle');return}if(q.ai&&!q.personal){q.taken=true;crime(.7)}q.ai=false;q.owner=p;oneShot14(q,'latch');p.car=q;p.x=q.x;p.z=q.z;p.a=q.a;let buddy=chars[1-active];if(q.kind!=='bike'&&escort&&!buddy.car&&dist(buddy,p)<12){buddy.car=q;buddy.x=q.x;buddy.z=q.z}camYaw=q.a;notify(modelFor(q)?.name||'Vehicle entered')}
function swap(){if(!playing||dead||scene||paused)return;if(interior){notify('Exit the interior before switching characters');return}let previous=p;active=1-active;p=chars[active];if(p.car){p.car.owner=p;camYaw=p.car.a}else camYaw=p.a;camPos=[p.x-Math.sin(camYaw)*6,4,p.z-Math.cos(camYaw)*6];notify('Now playing '+p.name)}
function toggleBuddy(){if(scene||interior)return;escort=!escort;if(!escort){let b=chars[1-active];if(b.car&&b.car===p.car){if(!leaveCar(b,p.car)){escort=true;notify('No room for companion to exit');return}}notify(b.name+' staying here')}else{let b=chars[1-active];if(dist(b,p)>120&&!heat){if(b.car){if(b.car.owner===b){b.car.owner=null;b.car.speed=0}b.car=null}let q=closestOpen(p.x+2,p.z+2);if(q){b.x=q.x;b.z=q.z;b.route=null;}}notify(b.name+' following you')}}
function switchWeather(){sky19.due=elapsed+240;weather=weather==='CLEAR'?'RAIN':weather==='RAIN'?'STORM':weather==='STORM'?'OVERCAST':'CLEAR';notify('Weather: '+weather)}
let keys={},stick={x:0,y:0},firing=false;
function action(){if(paused||dead||interior)return;if(p.car)return;if(currentEquipment().id==='none')return;fire9()}
let lastShot=-10,spawnTimer=0;
function copSpawn(){let candidates=[...roadNodes.values()].filter(n=>dist(n,p)>28&&dist(n,p)<110);let n=candidates.length?pick(candidates):[...roadNodes.values()].sort((a,b)=>dist(a,p)-dist(b,p))[1];let x=n.x,z=n.z;cops.push({x,z,a:angle({x,z},p),col:'#253d58',kind:'police',speed:0,damage:0})}
function followRoute(b,goal){let cell=5, ix=Math.round(b.x/cell),iz=Math.round(b.z/cell),gx=Math.round(goal.x/cell),gz=Math.round(goal.z/cell);let key=(x,z)=>x+','+z,start=key(ix,iz),front=[[ix,iz]],prev=new Map([[start,null]]),end=null;for(let i=0;i<front.length&&i<8500;i++){let [x,z]=front[i];if(Math.abs(x-gx)+Math.abs(z-gz)<=1){end=key(x,z);break}for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let nx=x+dx,nz=z+dz,k=key(nx,nz);if(prev.has(k)||blocked(nx*cell,nz*cell,.8))continue;prev.set(k,key(x,z));front.push([nx,nz])}}if(!end)return null;let route=[];while(end&&end!==start){let [x,z]=end.split(',').map(Number);route.push({x:x*cell,z:z*cell});end=prev.get(end)}return route.reverse()}
function update(dt){advanceSky19(dt);if(online19)return crewTick19(dt);elapsed+=dt;day=(day+dt*.02)%24;if(toastUntil<elapsed)$('toast').classList.remove('show');if(paused||dead){if(sideJob?.deadline)sideJob.deadline+=dt;if(deadline)deadline+=dt;return}let up=keys.w||keys.arrowup||keys.accel?1:keys.s||keys.arrowdown||keys.rev?-1: -stick.y,left=keys.a||keys.arrowleft?1:keys.d||keys.arrowright?-1:-stick.x;let sprint=keys.shift||keys.sprint;
 if(padState19){if(!up)up=padState19.up;if(!left)left=padState19.left;sprint||=padState19.run}
afterTick9(dt);if(paused)return;stepDoors18(dt);populate17();beginBodies();if(!interior)props13(dt);
if(p.car){let q=p.car;drivePhysics(q,up,left,sprint||keys.fire||keys[' '],dt);
p.x=q.x;p.z=q.z;p.a=q.a;if(elapsed-yawTouched>1.8)camYaw+=wrap(q.a-camYaw)*Math.min(1,dt*3);velocity=Math.abs(q.speed);
}else{let n=Math.hypot(up,left);p.run13=lerp(p.run13||0,n>.08&&sprint&&stamina>2?1:0,Math.min(1,dt*8));p.gait=lerp(p.gait||0,n>.08?1:0,Math.min(1,dt*10));if(n>.08){let speed=sprint&&stamina>2?5.85:2.54, dx=(Math.sin(camYaw)*up+Math.cos(camYaw)*left)/Math.max(1,n),dz=(Math.cos(camYaw)*up-Math.sin(camYaw)*left)/Math.max(1,n);p.a+=wrap(Math.atan2(dx,dz)-p.a)*Math.min(1,dt*15);moveEntity(p,dx*speed*dt,dz*speed*dt);p.step+=dt*(speed>4?16:11)*Math.min(1,n)}velocity=0}
let b=chars[1-active];if(!interior)yield18(b,dt);b.gait=lerp(b.gait||0,escort&&!b.car&&dist(b,p)>3?1:0,Math.min(1,dt*8));if(interior){if(interior.outside.some(v=>v.person===b)&&escort&&dist(b,p)>3){b.a=angle(b,p);moveEntity(b,Math.sin(b.a)*dt*2.3,Math.cos(b.a)*dt*2.3);b.step+=dt*7}endBodies();if(sideJob?.deadline)sideJob.deadline+=dt;if(deadline)deadline+=dt;return}if(escort&&p.car?.kind==='bike'&&!b.car&&dist(p,b)>25){b.route=null}else if(b.car){b.x=b.car.x;b.z=b.car.z;b.a=b.car.a;if(escort&&b.car!==p.car){let old=b.car;if(leaveCar(b,old)&&old.owner===b){old.owner=null;old.speed=0}}}else if(escort){if(p.car&&p.car.kind!=='bike'&&dist(b,p)<5){b.car=p.car;b.x=p.x;b.z=p.z;b.route=null}else{let d=dist(b,p);if(d>3){let doorGoal=escort18(b),goal=doorGoal||p;if(!doorGoal&&d>9){if(!b.route||elapsed>(b.routeTime||0)){b.route=d>120?gpsPath(b,p).slice(1):followRoute(b,p);b.routeTime=elapsed+1.5}if(b.route?.length){if(dist(b,b.route[0])<1.6)b.route.shift();if(b.route.length)goal=b.route[0]}}b.a=angle(b,goal);let sp=clamp(d*.75,2,8);moveEntity(b,Math.sin(b.a)*sp*dt,Math.cos(b.a)*sp*dt);b.step+=dt*9}}}
for(let q of cars){if(!q.ai||q.owner||dist(q,p)>650)continue;if(q.traffic){let t=q.traffic,goal=t.path[t.idx];if(Math.hypot(q.x-goal[0],q.z-goal[1])<7){t.idx=(t.idx+1)%t.path.length;goal=t.path[t.idx]}let a=angle(q,{x:goal[0],z:goal[1]}),next=q.a+wrap(a-q.a)*Math.min(1,dt*3.3);if(!bodyBlock(q,q.x,q.z,next))q.a=next;traffic13(q,Math.abs(wrap(a-q.a))>.65?Math.min(5,q.cruise):q.cruise,dt);moveEntity(q,Math.sin(q.a)*q.speed*dt,Math.cos(q.a)*q.speed*dt);continue}let cruise=q.cruise??(q.cruise=Math.max(5,q.speed));traffic13(q,cruise,dt);if(q.speed>0){let nx=q.x+Math.sin(q.a)*q.speed*dt,nz=q.z+Math.cos(q.a)*q.speed*dt;
 // Traffic wraps at the edge of the city. Never teleport into another body.
 if(Math.abs(nx)>252||Math.abs(nz)>252){let x=Math.abs(nx)>252?-Math.sign(nx)*251:nx,z=Math.abs(nz)>252?-Math.sign(nz)*251:nz;if(!bodyBlock(q,x,z)){q.x=x;q.z=z;indexBody(q)}else q.speed=0}
 else moveEntity(q,nx-q.x,nz-q.z,1.2);
 }}

for(let q of people)if(dist(q,p)<400){
 let ox=q.x,oz=q.z;
 q.tick11=(q.tick11||0)+dt;
 if(dist(q,p)>75&&!q.panic&&!q.reportUntil&&q.tick11<.14&&((q.id+Math.round(elapsed*30))%5))continue;
 const step=Math.min(.17,q.tick11);npcStep(q,step);q.tick11=0;q.gait=lerp(q.gait||0,Math.hypot(q.x-ox,q.z-oz)>.003?1:0,1-Math.exp(-step*10))}
if(keys[' ']||keys.fire)action();
for(let s of shots){s.x+=Math.sin(s.a)*70*dt;s.z+=Math.cos(s.a)*70*dt;s.t-=dt;if(blocked(s.x,s.z,.1))s.t=0;for(let q of cops)if(dist(s,q)<1.8){q.damage+=45;s.t=0;recordIncident(.5)}}
shots=shots.filter(s=>s.t>0);cops=cops.filter(q=>q.damage<100);
updatePolice(dt);endBodies();if(dead)return;updateEconomy(dt);staff19(dt);updateFuel();updateSide();genTick(dt);
if(p.health<=0){dead=true;openPanel('busted');return}
if(!checkpoint20()&&gpsWaypoint&&dist(p,gpsWaypoint)<7){gpsWaypoint=null;routeCache=null;notify('Waypoint reached')}missionUpdate();
}
function shadowEllipse(x,z,rx,rz,a=0){let c=Math.cos(a),s=Math.sin(a),y=.175;for(let i=0;i<12;i++){let t=i*TAU/12,u=(i+1)*TAU/12;let pt=t=>[x+Math.cos(t)*rx*c+Math.sin(t)*rz*s,y,z-Math.cos(t)*rx*s+Math.sin(t)*rz*c];const n=[0,1,0];vert([x,y,z],n,[0,0,50]);vert(pt(t),n,[1,0,50]);vert(pt(u),n,[1,0,50])}}
function tire(q,u,v,r=.34){const a=q.a,c=Math.cos(a),s=Math.sin(a),x=q.x+u*c+v*s,z=q.z-u*s+v*c;const pt=(o,r,t)=>[x+o*c+Math.cos(t)*r*s,.36+Math.sin(t)*r,z-o*s+Math.cos(t)*r*c];for(let i=0;i<10;i++){let j=i*TAU/10,k=(i+1)*TAU/10,m=(j+k)/2;quad(pt(-.16,r,j),pt(.16,r,j),pt(.16,r,k),pt(-.16,r,k),[s*Math.cos(m),Math.sin(m),c*Math.cos(m)],'#20282e');const out=u>0?.171:-.171;tri(pt(out,0,0),pt(out,r*.64,j),pt(out,r*.64,k),[c*Math.sign(u),0,-s*Math.sign(u)],q.wheel==='dark'?'#42494e':'#aebbbb')}}
function carModel(q,police=false){if(!police&&modelFor(q)&&(q===p.car||dist(q,p)<(qualityScale<.56?22:37)||q.kind==='boat'||q.kind==='bike'))return drawRide(q);if(dist(q,p)>(qualityScale<.56?22:44)&&!scene){lowDetailCar(q,police);return}const a=q.a,s=Math.sin(a),c=Math.cos(a),l=q.kind==='truck'?5.0:4.5,w=q.kind==='truck'?2.08:1.89,h=q.kind==='truck'?1.95:1.48;function pt(u,y,v){return[q.x+u*c+v*s,y+(q.suspension||0)+u*(q.roll||0),q.z-u*s+v*c]}function b(u,y,v,ww,hh,dd,col){box(q.x+u*c+v*s,y+(q.suspension||0)+u*(q.roll||0),q.z-u*s+v*c,ww,hh,dd,col,a)}function face(points,n,col){quad(...points.map(p=>pt(...p)),n,col)}
 shadowEllipse(q.x,q.z,w*.69,l*.59,a);let body=q.col,top=.94,half=w*.5,tail=l*.47,front=l*.5;
 // Chamfered body with sculpted hood and trunk.
 b(0,.27,0,w*.86,.23,l*.94,'#27323a');
 face([[-half,.38,-tail],[half,.38,-tail],[half*.93,top,-tail+.2],[-half*.93,top,-tail+.2]],[-s,0,-c],body);
 face([[-half,.38,front],[half,.38,front],[half*.87,.83,front-.26],[-half*.87,.83,front-.26]],[s,0,c],body);
 for(let sign of [-1,1]){let u=half*sign;face([[u,.38,-tail],[u,.38,front],[u*.88,.83,front-.26],[u*.93,top,-tail+.2]],[c*sign,0,-s*sign],body)}
 face([[-half*.93,top,-tail+.2],[half*.93,top,-tail+.2],[half*.87,.83,front-.26],[-half*.87,.83,front-.26]],[0,1,0],body);
 let cabW=half*.86,rear=-l*.30,near=l*.22,roofRear=-l*.20,roofFront=l*.06;
 face([[-cabW,.94,rear],[cabW,.94,rear],[cabW*.85,h,roofRear],[-cabW*.85,h,roofRear]],[-s,.3,-c],'#355964');
 face([[-cabW,.88,near],[cabW,.88,near],[cabW*.85,h,roofFront],[-cabW*.85,h,roofFront]],[s,.44,c],'#426977');
 for(let sign of [-1,1]){let u=cabW*sign;face([[u,.94,rear],[u,.88,near],[u*.85,h,roofFront],[u*.85,h,roofRear]],[c*sign,.15,-s*sign],'#304c59');b(u*.96,.93,-.04,.045,.34,.08,body);b(half*sign,.72,-.12,.035,.035,.28,'#aab7b7');b(half*sign,.92,near-.1,.17,.12,.25,body)}
 face([[-cabW*.85,h,roofRear],[cabW*.85,h,roofRear],[cabW*.85,h,roofFront],[-cabW*.85,h,roofFront]],[0,1,0],body);b(0,h-.015,(roofRear+roofFront)*.5,cabW*1.8,.055,roofFront-roofRear,body);
 for(let sign of [-1,1]){tire(q,sign*w*.49,l*.29);tire(q,sign*w*.49,-l*.29);b(sign*w*.31,.63,front-.005,.37,.16,.075,lampColor10('#fff0b9'));b(sign*w*.31,.69,-tail-.02,.38,.16,.075,lampColor10('#eb554c'))}
 b(0,.40,front+.01,w*.7,.17,.10,'#526069');b(0,.4,-tail-.025,w*.73,.15,.1,'#46545a');b(0,.51,-tail-.075,.40,.16,.055,'#d1d6ce');
 if(q.damage>32){b(half*.62,.81,front-.38,.25,.055,.44,'#5c6062');if(q.damage>68)b(-half*.45,1.05,front-.7,.42,.07,.32,'#434749')}
 if(police){b(0,h+.065,-.22,1.35,.17,.24,'#263947');let flash=q.state==='PATROL'?'#4f7789':Math.floor(elapsed*7)%2?lampColor10('#ff4439'):'#9d393b';b(-.43,h+.23,-.22,.45,.13,.25,flash);b(.43,h+.23,-.22,.45,.13,.25,q.state==='PATROL'?'#58788e':Math.floor(elapsed*7)%2?'#315fab':lampColor10('#55bbff'));for(let sign of [-1,1])b(sign*half,.65,-.12,.04,.25,l*.38,'#e5e9e2')}
}
function orb(x,y,z,rx,ry,rz,col,detail=7){
 const rings=detail>=11?7:4,pigment=color(col);
 const point=(i,j)=>{
  const a=j*TAU/detail,b=i*PI/rings-PI*.5,X=Math.cos(b)*Math.cos(a),Y=Math.sin(b),Z=Math.cos(b)*Math.sin(a);
  return [[x+X*rx,y+Y*ry,z+Z*rz],norm([X/(rx||1),Y/(ry||1),Z/(rz||1)])]
 };
 const put=v=>vert(v[0],v[1],pigment);
 let last=Array.from({length:detail},(_,j)=>point(0,j));
 for(let i=1;i<=rings;i++){
  const row=Array.from({length:detail},(_,j)=>point(i,j));
  for(let j=0;j<detail;j++){
   const k=(j+1)%detail;
   if(i>1){put(last[j]);put(last[k]);put(row[k])}
   if(i<rings){put(last[j]);put(row[k]);put(row[j])}
  }
  last=row
 }
}
function tube(a,b,r1,r2,col){let dir=norm(b.map((v,i)=>v-a[i])),right=norm(cross(dir,Math.abs(dir[1])>.8?[1,0,0]:[0,1,0])),up=cross(dir,right),pt=(p,r,t)=>p.map((v,i)=>v+r*(right[i]*Math.cos(t)+up[i]*Math.sin(t)));for(let i=0;i<6;i++){let t=i*TAU/6,u=(i+1)*TAU/6,m=(t+u)/2;quad(pt(a,r1,t),pt(a,r1,u),pt(b,r2,u),pt(b,r2,t),right.map((v,j)=>v*Math.cos(m)+up[j]*Math.sin(m)),col)}}
function human(q,hero=false){if(q.car)return;const skinMat=color(q.skin).slice();skinMat[1]=-skinMat[1];if(!hero&&dist(q,p)>(qualityScale<.56?17:28)){lowDetailHuman(q);return}let s=Math.sin(q.a),c=Math.cos(q.a),st=q.stumble>0,scale=q.height||1,wide=q.shape||1,f=Math.sin(q.step||0)*.20*(q.gait??0), bob=Math.abs(Math.sin(q.step||0))*.021*(q.gait??0)+Math.sin(elapsed*2.3+(Number(q.id)||0))*.005;
 if(st&&fallen9.has(q))return drawFall9(q);if(st){shadowEllipse(q.x,q.z,.45,.67,q.a);box(q.x,.15,q.z,.40,.52,.62,q.shirt,q.a);orb(q.x,.85,q.z,.15,.19,.15,skinMat,6);return}
 const phase=q.step||0,gait=q.gait||0,run=q.run13||0,crouch=q===p&&cover9,shift=crouch?.34:0;
 const idle26=Math.sin(elapsed*1.64+q.x*.13+q.z*.31)*(1-Math.min(1,gait));
 const floor26=sole26(q);
 const twist20=Math.cos(phase)*gait*.135+idle26*.043,sway20=gait*Math.sin(phase)*.021+idle26*.014;
 function pt(u,y,v){
  let lean=Math.max(0,y-.76),rot=twist20*lean;
  u+=sway20*clamp((y-.24)*1.7,0,1);
  if(y>1.35)u+=.009*idle26;
  v+=lean*(run*.17+(crouch?.25:0)+gait*.023)+rot*u;
  return [q.x+u*c+v*s,floor26+(y+bob*clamp(y*2.6,0,1)-shift*clamp(y/.75,0,1))*scale,q.z-u*s+v*c]
 }
 function b(u,y,v,w,h,d,col){let n=pt(u,y,v);box(n[0],n[1],n[2],w*wide,h*scale,d,col,q.a)}
 shadowEllipse(q.x,q.z,.37,.29,q.a);let hip=.82,shoulder=1.29;
 for(let sign of [-1,1]){
  let swing=Math.sin(phase)*sign,forward=Math.cos(phase)*sign;
  let stride=gait*(.286+run*.14),k=swing*stride+(crouch?sign*.18:0);
  let lift=Math.max(0,forward)*gait*(.14+run*.18);
  let start=pt(sign*.097,hip,0),foot=pt(sign*.111,.112,k);
  foot[1]=floor26+.097+lift*scale;
  // Solve two equal-length links for the knee, with a forward bend pole.
  let dz=k,dy=Math.max(.08,start[1]-foot[1]),len=Math.hypot(dy,dz),bend=Math.sqrt(Math.max(0,(.384*scale)**2-len*len*.25));
  let knee=[(start[0]+foot[0])*.5+s*bend*dy/len,(start[1]+foot[1])*.5+bend*dz/len,(start[2]+foot[2])*.5+c*bend*dy/len];
  tube(start,knee,.108*wide,.085*wide,q.pants);tube(knee,foot,.087*wide,.061*wide,q.pants);
  box(foot[0]+s*.055,foot[1]-.081,foot[2]+c*.055,.146,.095,.267,'#263236',q.a);
  box(foot[0]+s*.055,foot[1]-.097,foot[2]+c*.055,.15,.027,.274,'#939798',q.a)
 }
 // Elliptical torso rings taper from hips to waist and collar.
 const rings=[[.748,.189,.133],[.871,.184,.123],[1.01,.166,.117],[1.216,.232,.151],[1.29,.222,.135],[1.368,.088,.083]];
 if(hero||dist(q,p)<7){
  const band=([y,w,d])=>[y,w*wide,d,0];
  contour27(q,pt,[rings[0],rings[1]].map(band),q.pants);
  contour27(q,pt,[rings[1],[.89,.19,.132],[.916,.18,.125],[.964,.185,.129],rings[2],[1.15,.223,.153],rings[3],rings[4],[1.338,.164,.112],rings[5]].map(band),q.shirt,14);
  contour27(q,pt,[[1.346,.15*wide,.111,0],[1.367,.098*wide,.09,0],[1.374,.065,.061,0]],'#394649');
  for(let k of [-1,1])orb(...pt(.205*k*wide,1.234,-.01),.094,.093,.103,q.shirt,7)
 }else for(let i=1;i<rings.length;i++)for(let j=0;j<10;j++){
  let a=j*TAU/10,e=a+TAU/10,m=(a+e)*.5;
  let point=([y,w,d],t)=>pt(Math.sin(t)*w*wide,y,d*Math.cos(t));
  let A=rings[i-1],B=rings[i];
  quad(point(A,a),point(B,a),point(B,e),point(A,e),[Math.sin(q.a+m),i===5?.81:.03,Math.cos(q.a+m)],i===1?q.pants:q.shirt)
 }
 for(let sign of [-1,1]){
  let k=sign*f,raised=(q.mood==='REPORTING'||q.mood==='CHECKING PHONE')&&sign===1,armed=q===p&&hero&&!scene&&currentEquipment().id!=='none';
  let elbow=q.wave19&&sign===1?pt(.46,1.47,.09):armed?pt(sign*.264,1.023,.112):pt(sign*(.276+run*.052),1.012+.066*run,-k*.72-.045);
  let hand=q.wave19&&sign===1?pt(.38+.12*Math.sin(elapsed*9),1.76+.038*Math.cos(elapsed*9),.16+.025*Math.sin(elapsed*4.5)):armed?pt(-.15+sign*.055,1.07-reloadMotion9()*.34,.38):raised?pt(sign*.21,1.49,.055):q.trip&&q.mood==='OPENING DOOR'?pt(sign*.22,1.11,.39):pt(sign*.252,.795+run*.23+Math.abs(k)*.3,.075-k+run*.12);
  let sleeve=pt(sign*.203*wide,shoulder-.04,-.01);
  tube(sleeve,elbow,.088,.065,q.shirt);tube(elbow,hand,.067,.044,skinMat);
  orb(hand[0],hand[1],hand[2],.052,.068,.056,skinMat,5);
  if(hero||dist(q,p)<5){
   const thumb=[hand[0]-sign*.035*c+.032*s,hand[1]+.002,hand[2]+sign*.035*s+.032*c];
   tube(thumb,[thumb[0]+s*.032,thumb[1]-.048,thumb[2]+c*.032],.021,.014,skinMat);
   for(let j=-1;j<=2;j++){
    const v=(j-.5)*.021,x=hand[0]+v*s,z=hand[2]+v*c;
    tube([x,hand[1]-.027,z],[x-sign*.017*c,hand[1]-.099+Math.abs(v)*.51,z+sign*.017*s],.013,.01,skinMat)
   }
  }
  if(q.nails26&&(hero||dist(q,p)<5))for(let j=-1;j<=1;j++){
   const nail=['','#e54656','#20bfae','#6c2357'][q.nails26];
   box(hand[0]+sign*.043*c+j*.018*s,hand[1]-.034,hand[2]-sign*.043*s+j*.018*c,.012,.022,.014,nail,q.a)
  }
  if(q.shopping&&sign===-1){
    box(hand[0],hand[1]-.31,hand[2],.22,.28,.26,'#dbb26e',q.a);
    tube(hand,[hand[0],hand[1]-.18,hand[2]],.018,.018,'#774d28')
   }
  if(raised){
   box(hand[0],hand[1],hand[2],.084,.154,.026,'#152c37',q.a);
   box(hand[0]-s*.016,hand[1]+.018,hand[2]-c*.016,.072,.119,.007,lampColor10('#83c9d8'),q.a)
  }
 }
 if(hero&&!q.bag){
  // Cross-body canvas pouch, webbing and brass adjuster follow torso twist.
  const strap=[[.16,1.32,-.086],[.086,1.22,-.149],[-.005,1.11,-.143],[-.123,.96,-.115]];
  for(let i=1;i<strap.length;i++)tube(pt(...strap[i-1]),pt(...strap[i]),.021,.021,"#3a312c");
  b(.079,1.19,-.157,.053,.049,.019,"#bc955e");
  b(-.086,.831,-.16,.263,.177,.1,"#45372d");
  b(-.086,.912,-.218,.267,.088,.022,"#795239");
  b(-.086,.883,-.232,.039,.063,.015,"#ba8c56");
 }
 if(q.umbrella){
  const k=pt(.19,1.91,.04);
  tube(pt(.19,.83,.04),k,.017,.017,'#3c4750');
  cone(k[0],k[1],k[2],.71,.06,.24,q.shirt,10)
 }
 const near27=hero||dist(q,p)<6;
 let h=pt(0,1.522,0);tube(pt(0,1.31,0),pt(0,1.445,0),.075,.062,skinMat);
 if(near27)portrait27(q,pt,skinMat,wide);
 else orb(h[0],h[1],h[2],.115*wide,.157*scale,.123,skinMat,hero?12:8);
 if(hero||dist(q,p)<7){
  if(!near27)orb(...pt(0,1.457,.028),.092*wide,.084*scale,.096,skinMat,8);
  for(let k of [-1,1]){
   const cuff=pt(k*.107,.848,-.126);
   tube(cuff,pt(k*.12,.786,-.108),.011,.011,'#696557');
   tube(pt(k*.176,.938,-.036),pt(k*.225,1.19,-.045),.006,.006,'#52545a');
  }
  tube(pt(-.07,1.326,-.099),pt(.07,1.326,-.099),.012,.012,'#c9bcb1')
 }
 let hair=pt(0,1.618,-.018);
 orb(hair[0],hair[1],hair[2],.123*wide,.083*scale,.136,q.hair,hero?12:8);
 if(q.cut26===1)for(let i=-2;i<=2;i++)orb(...pt(i*.045,1.686-.012*Math.abs(i),-.012),.054,.057,.109,q.hair,7);
 if(q.name==='Nina Vale'||q.bag||q.cut26===2){let tail=pt(.032*Math.sin(phase-.56)*gait,1.5+.02*gait*Math.cos(phase*2),-.13-.044*run);orb(...tail,.087,.135,.084,q.hair,7)}
 for(let k of [-1,1]){let e=pt(k*.117,1.51,0);orb(e[0],e[1],e[2],.029,.047,.033,skinMat,6)}
 if(dist(q,p)<14||hero){
  if(q.styleIndex===2||q.outfit==='night'){
   for(const k of [-1,1]){b(k*.058,1.534,.13,.098,.044,.02,'#182c37');b(k*.113,1.558,.056,.013,.014,.15,'#314451')}
   b(0,1.553,.137,.034,.012,.017,'#554444')
  }
  if(q.styleIndex===4||q.name==='Nina Vale'||q.cut26===3){
   for(const k of [-1,1]){const lock=pt(k*.105,1.495,-.041);orb(...lock,.046,.145,.085,q.hair,5)}
  }
  if(q.styleIndex===1||q.remote19){
   b(0,.94,.139,.016,.353,.022,'#e1c394');b(.113,1.139,.117,.104,.069,.014,'#efeed9');
   for(const k of [-1,1])b(k*.175,1.22,.075,.058,.029,.077,'#2d4655')
  }
 }
 if(dist(q,p)<18||hero){
  if(!near27){
   for(let sign of [-1,1])b(sign*.045,1.55,.117,.036,.013,.012,'#322628');
   b(0,1.47,.122,.06,.012,.013,'#98624c');b(0,1.52,.13,.03,.04,.023,skinMat)
  }
  if(near27){
   for(const k of [-1,1])tube(pt(k*.09,1.327,.082),pt(k*.019,1.236,.156),.009,.006,'#48565d');
   b(0,1.18,.156,.014,.078,.008,'#888d87');
   for(const y of [1.20,1.24])b(0,y,.162,.012,.012,.006,'#dfddd7')
  }
  if(q.outfit==='work'||q.outfit==='night'){b(0,.91,.124,.023,.34,.02,'#b1b6b5');b(-.10,1.11,.128,.11,.07,.018,'#424d52')}if(q.styleIndex===3||q.outfit==='street'){b(0,1.69,.01,.32,.07,.29,q.shirt);b(0,1.66,.11,.31,.035,.30,q.shirt)}}if(q.name==='Nina Vale')b(0,1.33,-.11,.18,.33,.13,q.hair);if(q.bag)b(0,1.02,-.21,.28,.33,.14,'#574d42');
}
function drawSignalLights(){for(let x of roads)for(let z of roads){if(Math.abs(x)>=240||Math.abs(z)>=240||Math.hypot(x-p.x,z-p.z)>81)continue;let green=((elapsed+x/80*.9+z/80*.7)%18+18)%18<9;box(x-10,3.7,z-10.24,.28,.21,.08,green?'#673a37':lampColor10('#ff3325'));box(x-10,3.4,z-10.24,.28,.21,.08,'#6f5e35');box(x-10,3.1,z-10.24,.28,.21,.08,green?lampColor10('#1cffab'):'#305645')}}
function marker(t){let r=2.4;for(let i=0;i<24;i++){let a=i*TAU/24,b=(i+1)*TAU/24;let c='#eec378';line(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r,t.x+Math.cos(b)*r,t.z+Math.sin(b)*r,.22,.15,c)}let y=2.9+Math.sin(elapsed*3)*.25;cone(t.x,y,t.z,.05,.5,.8,'#f0bf60',4);cone(t.x,y+.8,t.z,.5,.05,.6,'#ffe3a4',4)}
function setAttrib(buf){gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let [i,k] of ['aPos','aNorm','aCol'].entries()){gl.enableVertexAttribArray(loc[k]);gl.vertexAttribPointer(loc[k],3,gl.FLOAT,false,36,i*12)}}
let camEye=[0,0,0],rainDrops=[];
for(let i=0;i<65;i++)rainDrops.push({x:rn(-24,24),z:rn(-24,24),y:rn(0,18)});
function render(){
 const overhead=overhead16(),room=indoor18(),enclosed=room&&!room.slide;
 $('road16').style.display=overhead?'block':'none';
 if(overhead){driveFrame16();return}
 let budget=renderBudget();const photo26=modalMode==="photo";if(qualityScale<.56)budget={pixels:Math.min(budget.pixels,720000),cap:1,draw:155,people:47,shadows:false};let dr=Math.min(window.devicePixelRatio||1,budget.cap,Math.sqrt(budget.pixels/Math.max(1,canvas.clientWidth*canvas.clientHeight)))*qualityScale*(photo26?1:prefs26.scale/100);let W=Math.max(1,Math.round(canvas.clientWidth*dr)),H=Math.max(1,Math.round(canvas.clientHeight*dr));if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}gl.viewport(0,0,W,H);
if(!optics9)optics9=initOptics9();let cloud=sky19.cloud;
const rig=lightRig10(hours10[look10]??day,cloud),sky=rig.horizon,sun=rig.direct;
gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
let d=p.car?9+Math.min(5,velocity*.14):6.2,height=p.car?3.75:2.9,targetY=p.car?1.45:1.42;if(photo26&&photoState26)d=photoState26.radius;let dx=-Math.sin(camYaw)*d,dz=-Math.cos(camYaw)*d;for(let f=1;f>.16;f-=.12){if(p.car?.kind==='boat'||!blocked(p.x+dx*f,p.z+dz*f,.25)){dx*=f;dz*=f;break}}
let desired=[p.x+dx,height+camPitch*4,p.z+dz];let look=[p.x+Math.sin(camYaw)*(p.car?3:2.3),targetY,p.z+Math.cos(camYaw)*(p.car?3:2.3)];
if(firstPerson()){
 let walking=!p.car&&(keys.w||keys.s||keys.a||keys.d||Math.hypot(stick.x,stick.y)>.12),bob=walking?Math.sin(elapsed*11)*.023:0,eyeHeight=p.car?(p.car.kind==='truck'?1.67:1.28):(cover9?1.03:1.59)+bob;
 camPos=[p.x+(p.car?Math.sin(p.car.a)*.38:0),eyeHeight,p.z+(p.car?Math.cos(p.car.a)*.38:0)];
 look=[camPos[0]+Math.sin(camYaw)*10,camPos[1]-Math.sin(camPitch)*8,camPos[2]+Math.cos(camYaw)*10];
}else if(photo26)camPos=desired;else if(blocked(camPos[0],camPos[2],.1)||Math.hypot(camPos[0]-desired[0],camPos[2]-desired[2])>45)camPos=desired;else camPos=camPos.map((v,i)=>lerp(v,desired[i],.14));
camera18(camPos,look);camEye=camPos;let cinematic=scene?sceneCamera():null;if(cinematic){camPos=cinematic.eye;look=cinematic.look}
if(photo26&&photoState26&&!p.car&&!room){camPos[1]=1.82+camPitch*2.5;look=[p.x,1.42,p.z]}
let projection=perspective((!scene&&prefs26.fov!=="Auto"?prefs26.fov:firstPerson()?(W/H<.8?76:70):W/H<.8?75:scene?50:64)*PI/180,W/H,firstPerson()?.045:.12,570),view=lookAt(camPos,look),vp=mMult(projection,view);
if(!enclosed)atmosphere(rig,view,projection);
uploadRig10(loc,rig);probesFor12(camPos);updateSun16(rig,camPos);bindField12(loc);
if(!enclosed)streamCoast(camPos[0],camPos[2],budget.draw);sceneShadows(W,H,sun,!enclosed&&prefs26.shadow&&budget.shadows&&qualityScale>.64&&rig.sun[1]>.025);gl.uniform1f(loc.viewModel,0);
gl.uniformMatrix4fv(loc.vp,false,vp);gl.uniform3fv(loc.eye,camPos);gl.uniform3fv(loc.sunlight,sun);gl.uniform3fv(loc.fog,sky);gl.uniform1f(loc.rain,cloud);gl.uniform1f(loc.tick,elapsed);gl.uniform1f(loc.nightFactor,rig.lamps);let drawRange=budget.draw*(.58+qualityScale*.42),forward=norm([look[0]-camPos[0],0,look[2]-camPos[2]]),sideTan=Math.tan(38*PI/180)*W/H;const visible=(q,r,range)=>{let x=q.x-camPos[0],z=q.z-camPos[2],d2=x*x+z*z;if(d2>range*range)return false;let along=x*forward[0]+z*forward[2],cross=Math.abs(x*forward[2]-z*forward[0]);return d2<r*r||along>=-r&&cross<=Math.max(0,along)*sideTan+r*(1+sideTan)};

vertices=[];if(enclosed&&online19)for(const q of people)if(indoor18(q)===room)human(q);if(enclosed&&room.visitor)human(room.visitor);if(!enclosed){let dynamicRange=budget.people*(.65+qualityScale*.85);for(let q of cars)if(visible(q,7,dynamicRange)&&(!firstPerson()||q!==p.car))queueCar15(q);for(let q of cops)if(visible(q,7,dynamicRange))carModel(q,true);for(let q of people)if(visible(q,3,budget.people*(.64+qualityScale*.36)))human(q);drawSignalLights()}
 if(!online19)for(let i=0;i<postcards.length;i++){let q=postcards[i];if(!collection.has(i)&&dist(q,p)<36){let h=.38+Math.sin(elapsed*2.6+i)*.08;box(q.x,h,q.z,.25,.04,.35,'#eac6a1',elapsed*.6);box(q.x,h+.04,q.z,.16,.015,.24,'#5795a0',elapsed*.6)}}
 if(!online19)for(let q of places){if(dist(q,p)<24){cone(q.x,2.15,q.z,.025,.26,.5,'#9ddcca',4);cone(q.x,2.65,q.z,.26,.03,.3,'#d0e9dd',4)}}if(encounter&&dist(encounter,p)<70){cone(encounter.x,1.8,encounter.z,.05,.2,.35,'#f4b978',5);cone(encounter.x,2.15,encounter.z,.2,.02,.28,'#ffe4a0',5)}if(scene){for(let q of scene.cast)human(q,true)}else{for(let q of chars)if((q!==p||!firstPerson()&&Math.hypot(camPos[0]-p.x,camPos[2]-p.z)>.55)&&dist(q,p)<120)human(q,true);if(!firstPerson()&&!p.car)drawHeldEquipment(p);let t=goal();if(t)marker(t);if(missionCar&&missionCar.mission&&missionStage&&step()?.type==='recover'){cone(missionCar.x,2.4,missionCar.z,.05,.35,.5,'#8dd7e5',4)}}
for(let s of shots)box(s.x,1.2,s.z,.08,.08,1.4,'#fff2ab',s.a);
if(!interior){if(!room){drawProps13();gulls27()}drawDoors18(visible)}drawFX9();drawDamage22();drawPolice9();if((weather==='RAIN'||weather==='STORM')&&!interior&&!indoor18())showers26(visible);
let dyn=packFrame15();gl.bindBuffer(gl.ARRAY_BUFFER,dynamicBuf);gl.bufferData(gl.ARRAY_BUFFER,dyn,gl.DYNAMIC_DRAW);
gl.useProgram(pr);marketBind21(pr);
planar9(vp,visible,W,H,sky,solidCount26);
fastPipeline9(vp,sky,sun,rig);
if((graphics==="LOW"||qualityScale<.56)&&lean9)marketBind21(lean9.prog);
const intersects=frustum15(vp);
if(!enclosed)for(let q of tiles.values())if(intersects(q)&&(q.large||visible(q,q.radius,Math.max(140,drawRange)+q.radius))){setAttrib(q.buffer);
 const d2=(camPos[0]-q.x)**2+(camPos[2]-q.z)**2;
 const lean=graphics==='LOW'||qualityScale<.56;
 q.far16=lean&&!q.large&&d2>(q.radius+(q.far16?34:44))**2;
 gl.drawArrays(gl.TRIANGLES,0,q.far16?q.coarse16:q.count)}
if(!enclosed)for(let q of loadedSectors.values())if(visible(q,164,drawRange+(qualityScale<.56?94:160))){setAttrib(q.buffer);gl.drawArrays(gl.TRIANGLES,0,q.count)}
setAttrib(dynamicBuf);gl.drawArrays(gl.TRIANGLES,0,solidCount26);
if(solidCount26<dyn.length/9){
 gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,solidCount26,dyn.length/9-solidCount26);gl.depthMask(true)
}
gl.useProgram(pr);if(!enclosed)localLights10(vp,view,rig,visible);motion9(W,H);drawFirstPersonView(W,H);
}
const rad=$('radar').getContext('2d');
function district(){const room=indoor18();if(room)return title18(room).toUpperCase();if(interior)return interior.place.name.toUpperCase();if(regionDistrict())return regionDistrict();if(p.x>382)return p.z<-75?'OCEAN DRIVE':'PALMETTO ISLE';if(p.x>315)return 'GULF CAUSEWAY';if(p.x<-272)return 'CYPRESS COUNTY';if(p.z>265)return p.x>60?'FREIGHT HARBOR':'NORTH POINT';if(p.z<-265)return 'SOUTHBANK';if(p.x>270)return 'GOLDEN BEACH';if(p.x>180)return 'MARINA DISTRICT';if(p.x>-120&&Math.abs(p.z)<130)return 'CENTRAL CITY';return p.z>130?'NORTHSIDE':p.z<-130?'SOUTHBANK':'WEST END'}
function hud(){soundVehicle();updateVisualHUD();afterHud9();let t=sideTarget()||target();$('cash').textContent='$'+Math.round(wallet).toLocaleString();$('wanted').textContent='◆ '.repeat(Math.ceil(heat))+'◇ '.repeat(5-Math.ceil(heat));$('policeStatus').textContent=policeMode==='CLEAR'?'':policeMode==='REPORTING'?'CALL TO DISPATCH':policeMode==='SEARCH'?'SEARCH IN PROGRESS':policeMode==='PURSUIT'?'POLICE PURSUIT':'UNITS RESPONDING';$('policeStatus').className=policeMode.toLowerCase();$('arrestFill').style.width=(arrest*100)+'%';$('arrestMeter').style.display=arrest>0?'block':'none';$('stamina').style.width=stamina+'%';$('time').textContent=String(Math.floor(day)).padStart(2,'0')+':'+String(Math.floor(day%1*60)).padStart(2,'0');$('weather').textContent=weather;$('health').style.width=clamp(p.health,0,100)+'%';$('jobTitle').textContent=sideJob?sideJob.activity.name:job().title;$('jobText').textContent=sideJob?sideTarget().text:missionText();let timer=sideJob?sideJob.deadline:deadline;$('distance').textContent=t?(Math.round(dist(p,t))+' m · $'+(sideJob?sideJob.activity.price:job().pay)+(timer?' · '+Math.max(0,Math.ceil(timer-elapsed))+'s':'')):'STORY COMPLETE';$('missionCounter').textContent=sideJob?'SIDE ACTIVITY':finished()?'FREE ROAM':'CHAPTER '+(missionIndex+1)+' / '+story.length;$('district').textContent=district();$('speed').style.display=p.car?'block':'none';$('mph').textContent=Math.round(velocity*2.237);$('speedFill').style.width=Math.min(100,velocity/29*100)+'%';$('fuelText').textContent=p.car?'FUEL '+(tankSize(p.car)*p.car.fuel/100).toFixed(1)+' gal · '+Math.round(p.car.fuel)+'% · CONDITION '+Math.round(100-p.car.damage)+'%'+(p.car.damage>=96?' · ENGINE FAILED':p.car.damage>=65?' · ENGINE DAMAGED':Math.max(...zones22(p.car).slice(2))>=65?' · TIRE DAMAGE':''):'';const access=prompt18(),action17=access||nearInteraction();$('interactBtn').textContent=action17;$('hint').textContent=access?hint18(access):action17!=='USE'?'F / '+action17+' · '+((sideTarget()?.interact||sideTarget()?.fish)&&!p.car&&dist(p,sideTarget())<12?sideTarget().text:nearestPlace()?.name||'Interact'):p.car?'E / ENTER · Exit vehicle':nearestCar()?'E / ENTER · '+(modelFor(nearestCar())?.name||'Drive vehicle'):'';$('hint').style.display=$('hint').textContent?'block':'none';$('useBtn').textContent=p.car?'EXIT':access||'ENTER';$('reverseBtn').style.display=p.car?'block':'none';$('accelerateBtn').style.display=p.car?'block':'none';$('runBtn').textContent=p.car?'BRAKE':'SPRINT';$('fireBtn').textContent=p.car?'BRAKE':currentEquipment().id==='none'?'ACTION':'FIRE';$('character').textContent=p.name.split(' ')[0].toUpperCase()+' · SWITCH';$('buddy').textContent=escort?'TOGETHER':'SOLO';if(online19)crewHud19();else shiftHud19();drawMap(rad,256,256);}
function openPanel(mode){if(online19&&mode!=='map'&&mode!=='access19')mode='crew19';if(scene||dead&&mode!=='busted'||modalMode==='ticket9'&&ticket9&&mode!=='ticket9'||modalMode==='heist9'&&mode!=='heist9')return;
 $('modal').classList.remove('dealer');keys={};stick={x:0,y:0};modalMode=mode;paused=true;$('modal').classList.remove('hidden');let out=$('panelContent');$('modal').classList.remove('atlas');if(mode==='map'){openAtlas(out);return}if(mode==='crew19'){crewPanel19(out);return}if(mode==='access19'){options19(out);return}if(mode==='trail19'){trailPanel19(out);return}if(mode==='properties19'){properties19(out);return}
 if(mode==='service'&&selectedService?.brand){shopPanel17(out,selectedService);return}
 if(afterPanel9(mode,out))return;if(genPanel(mode,out))return;if(openProductionPanel(mode,out)||openLivingPanel(mode,out)){if(mode==='service')addInteriorButton(out,selectedService);return}
if(mode==='story'){out.innerHTML='<h2>Story missions</h2><p>Harbor City · After Hours</p>'+story.map((j,i)=>'<div class="storyItem"><span>'+String(i+1).padStart(2,'0')+'</span><div><strong>'+j.title+'</strong><small>'+j.district+' · $'+j.pay.toLocaleString()+'</small></div><b>'+(i<missionIndex?'COMPLETE':i===missionIndex?'ACTIVE':'LOCKED')+'</b></div>').join('');}
if(mode==='phone'){out.innerHTML='<h2>Harbor Mobile</h2><p>'+p.name+' · Balance $'+wallet.toLocaleString()+'</p><button id="trailPhone19">Coastal passport<small>18 stops · Stamp your book at the counter</small></button><button id="local19">Neighborhood<small>Homes, storefronts and counter shifts</small></button><button id="motorsPhone">Harbor Motors<small>150 cars · bikes · boats · garage</small></button><button id="kitPhone">Equipment workshop<small>Customize or reload</small></button><button id="storyPhone">Story missions<small>View the campaign and chapter progress</small></button><button id="activitiesPhone">Side activities<small>Fourteen jobs across Harbor County</small></button><button id="directoryPhone">City directory<small>Fuel stations, garages, shops and properties</small></button><button id="profilePhone">Profile &amp; assets<small>Reputation, collectibles and business income</small></button><button id="controls19">Controls &amp; access<small>Overhead view, text size and gamepad</small></button><button id="settingsPhone">Game settings<small>Mobile graphics and Home Screen installation</small></button><button id="switchPhone">Switch character<small>Play as '+chars[1-active].name+'</small></button><button id="buddyPhone">'+(escort?'Explore solo':'Reunite')+'<small>'+(escort?'Companion waits at their current location':'Companion follows you when nearby')+'</small></button><button id="weatherPhone">Change weather<small>Current: '+weather+'</small></button><button id="repairPhone">Roadside assistance · $45<small>Emergency fuel or temporary mechanical repair</small></button><button id="paintPhone">Respray car · $50<small>Available while in a vehicle</small></button><button id="savePhone">Save progress<small>Stored on this device</small></button>';
$('trailPhone19').onclick=()=>openPanel('trail19');$('local19').onclick=()=>openPanel('properties19');$('motorsPhone').onclick=()=>openPanel('dealer9');$('kitPhone').onclick=()=>openPanel('kit9');$('storyPhone').onclick=()=>openPanel('story');$('activitiesPhone').onclick=()=>openPanel('activities');$('directoryPhone').onclick=()=>openPanel('directory');$('profilePhone').onclick=()=>openPanel('profile');$('controls19').onclick=()=>openPanel('access19');$('settingsPhone').onclick=()=>openPanel('settings');$('switchPhone').onclick=()=>{closePanel();swap()};$('buddyPhone').onclick=()=>{closePanel();toggleBuddy()};$('weatherPhone').onclick=()=>{closePanel();switchWeather()};$('repairPhone').onclick=()=>{closePanel();roadsideDamage22()};$('paintPhone').onclick=()=>{closePanel();if(!p.car)return notify('Enter a vehicle first');if(wallet<50)return notify('Not enough cash');wallet-=50;p.car.col=carColors[(++paintChoice)%carColors.length];notify('Fresh paint applied')};$('savePhone').onclick=()=>{closePanel();save()};addGenPhone(out)}
if(mode==='pause'){out.innerHTML='<h2>Paused</h2><p>Walk or drive using WASD or the touch joystick. Drag the world to rotate the camera. Switch between Kai and Nina, explore together or solo, and complete contracts.</p><button id="resume">Resume</button><button id="photo12">Photo mode<small>Orbit, adjust the lens and save a still</small></button><button id="savePause">Save progress</button><button id="loadPause">Load last save</button><button id="restart">New game</button>';$('resume').onclick=closePanel;$('photo12').onclick=photo12;$('exitPhoto').onclick=closePanel;$('savePause').onclick=()=>{closePanel();save()};$('loadPause').onclick=()=>{closePanel();load()};$('restart').onclick=()=>{if(confirm('Start a new game? Your saved progress stays available.'))location.reload()}}
if(mode==='busted'){let bail=Math.min(wallet,100+Math.ceil(heat)*50);out.innerHTML='<h2>'+(p.health<=0?'Mercy Hospital':'County Jail')+'</h2><p>'+p.name+' · Your current objective will reset.</p><button id="respawn">'+(p.health<=0?'Treatment':'Post bail')+' · $'+bail+'</button><button id="time9">Wait six in-game hours · Free</button>';$('time9').onclick=()=>{day=(day+6)%24;bail=0;$('respawn').onclick()};$('respawn').onclick=()=>{wallet=Math.max(0,wallet-bail);for(let q of chars){if(q.car)q.car.owner=null;q.car=null;q.x=3+(q===chars[1]?2:0);q.z=24;q.health=100}clearPolice(true);dead=false;closePanel();if(sideJob)endSide(true);if(!finished()&&missionStage)restartObjective();save(true)}}
}
function closePanel(){photoState26=null;$('game').classList.remove('photograph');$('modal').classList.remove('dealer');if(modalMode==='ticket9'&&ticket9){ticket9=null;kickPolice(1)}if(dead||modalMode==='branch'&&!gen.choice)return;$('modal').classList.remove('atlas');$('modal').classList.add('hidden');modalMode='';paused=!playing}
let slot16='harbor-city-save';
function save(quiet=false){if(online19)return;try{
 if(town19.task)town19.task.remaining=Math.max(0,town19.task.until-elapsed);
 write19(slot16,JSON.stringify({storyVersion:2,saveRevision:19,town19,garage9:storeGarage(),look10,crew9,mod9,clip9,blur9,living:livingSave(),generation:genSave(),wallet,day,weather,missionIndex,missionStage:0,active,escort,chars:chars.map(savePosition)}));if(!quiet)notify('Progress saved')}catch(e){notify('Save is unavailable in this browser')}}
function load(){try{let s=read19();if(!s)return notify('No saved game found');for(let q of chars)if(q.car)q.car.owner=null;for(let i=0;i<2;i++){Object.assign(chars[i],s.chars[i]);chars[i].car=null}({wallet,day,weather,active,escort}=s);missionIndex=s.storyVersion===2?clamp(s.missionIndex||0,0,story.length):0;missionStage=0;missionCar=null;deadline=0;gpsWaypoint=null;routeCache=null;p=chars[active];livingLoad(s);genLoad(s);state9(s);separateOnLoad11();look10=Number.isInteger(s.look10)&&looks10[s.look10]?s.look10:0;camYaw=p.a;camPos=[p.x,4,p.z-7];notify(s.recovered?'Recovered previous save':'Progress loaded')}catch(e){notify('Unable to load save')}}
$('start9').onclick=()=>{try{if(localStorage.getItem('harbor-city-save'))load()}catch{}$('intro').classList.add('hidden');playing=true;startAmbience();openPanel('dealer9')};
$('walk18').onclick=()=>{
 if(playing)return;
 const shop=tide17.shops.find(q=>q.closes===24&&dist(q,p)<33);
 const lot=tide17.parcels[shop.lot];
 slot16='harbor-drive-16';auto16=true;day=18.4;look10=0;loadout[0]='none';
 Object.assign(p,coords18(lot,0,-3.26));
 Object.assign(chars[1-active],coords18(lot,-2.35,-3.45));
 camYaw=p.a=angle(p,{x:lot.fx,z:lot.fz});
 camPos=[p.x-Math.sin(camYaw)*4.2,2.23,p.z-Math.cos(camYaw)*4.2];
 $('intro').classList.add('hidden');playing=true;paused=false;
 startAmbience();notify('Open the door and walk in · Quick save')
};
$('drive16').onclick=()=>{
 if(playing)return;
 slot16='harbor-drive-16';auto16=true;
 $('intro').classList.add('hidden');playing=true;paused=false;
 startAmbience();qualityScale=graphics==='LOW'?.72:1;
 enterExit();
 notify('Quick drive · Separate save');
};
try{if(localStorage.getItem('harbor-drive-16'))$('resume16').style.display='block'}catch{}
$('resume16').onclick=()=>{
 slot16='harbor-drive-16';auto16=true;$('continueGame').onclick()
};
function refreshTitle9(){if(!playing)studioRender9(fleet[7],'#e56c31','dark','preview9')}
window.addEventListener('resize',refreshTitle9);requestAnimationFrame(refreshTitle9);$('play').onclick=()=>{$('intro').classList.add('hidden');playing=true;paused=false;startAmbience();beginScene('Harbor City · After Hours',[['Kai','New city. Fresh start.'],['Nina','Mara has a job lined up for us. Meet her downtown.'],['Kai','Let’s see what this city has to offer.']],p,()=>notify('Head to the first story marker'))};$('continueGame').onclick=()=>{$('intro').classList.add('hidden');playing=true;paused=false;load();startAmbience()};$('mapBtn').onclick=()=>openPanel('map');$('phoneBtn').onclick=()=>openPanel('phone');$('pauseBtn').onclick=()=>openPanel('pause');$('close').onclick=closePanel;
const switchRow=document.createElement('div');switchRow.id='switchRow';switchRow.innerHTML='<button id="character">KAI · SWITCH</button><button id="buddy">TOGETHER</button>';document.querySelector('header').after(switchRow);$('character').onclick=swap;$('buddy').onclick=toggleBuddy;$('viewBtn').onclick=switchCamera;$('gearBtn').onclick=cycleEquipment;
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(modalMode==='photo'){if(k==='escape')closePanel();return}if(!playing||e.target?.tagName==='SELECT'&&k!=='escape')return;if(scene){if(k==='escape')endScene();else if(k===' '||k==='enter')advanceScene();e.preventDefault();return}keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;if(k==='t'&&!paused){view19();return}if(online19){
 if(k==='escape'||k==='p'||k==='m'){if(modalMode)closePanel();else openPanel(k==='m'?'map':'crew19')}
 if(!paused){if(k==='e')intent19('ride');if(k==='f')useCrew19();if(k==='v')switchCamera();if(k===' '&&!p.car)intent19('wave')}
 return
 }if(playing&&!paused){if(k==='h')horn14();if(k==='l')reload9();if(k==='c'&&canCover9())cover9=!cover9;if(k==='b')openPanel('dealer9')}if(k==='v')switchCamera();if(k==='r')cycleEquipment();if(k==='e')enterExit();if(k==='f')interact();if(k==='tab'||k==='q'){e.preventDefault();swap()}if(k==='g')toggleBuddy();if(k==='m')modalMode==='map'?closePanel():openPanel('map');if(k==='p')modalMode==='phone'?closePanel():openPanel('phone');if(k==='escape')modalMode?closePanel():openPanel('pause')});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>{keys={};stick={x:0,y:0};$('knob').style.transform='' });$('useBtn').onclick=enterExit;$('interactBtn').onclick=interact;$('nextScene').onclick=advanceScene;$('skipScene').onclick=endScene;
for(let b of document.querySelectorAll('[data-action]')){let key=b.dataset.action;b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);keys[key]=true});b.addEventListener('pointerup',()=>keys[key]=false);b.addEventListener('pointercancel',()=>keys[key]=false)}
let stickId=null;function joystick(e){let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,max=r.width*.32,d=Math.hypot(x,y)||1;stick.x=x/d*Math.min(1,d/max);stick.y=y/d*Math.min(1,d/max);$('knob').style.transform='translate('+stick.x*max+'px,'+stick.y*max+'px)'}
$('stick').addEventListener('pointerdown',e=>{stickId=e.pointerId;$('stick').setPointerCapture(e.pointerId);joystick(e)});$('stick').addEventListener('pointermove',e=>{if(e.pointerId===stickId)joystick(e)});for(let t of ['pointerup','pointercancel'])$('stick').addEventListener(t,e=>{if(e.pointerId===stickId){stickId=null;stick={x:0,y:0};$('knob').style.transform=''}});
let drag=null;canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!scene&&!paused&&drag&&drag.id===e.pointerId){camYaw-=(e.clientX-drag.x)*.006*input19.sensitivity;camPitch=clamp(camPitch+(e.clientY-drag.y)*.003*input19.sensitivity*(input19.invert?-1:1),cameraMode==='FIRST'?-.68:-.17,.68);yawTouched=elapsed;drag.x=e.clientX;drag.y=e.clientY}});for(let t of ['pointerup','pointercancel'])canvas.addEventListener(t,()=>{drag=null});initLivingCity();initGeneration();extend9();streets17();guide19();
 $('cover9').onclick=()=>{if(canCover9())cover9=!cover9};try{$('continueGame').style.display=localStorage.getItem('harbor-city-save')?'block':'none'}catch(e){$('continueGame').style.display='none'}let last=performance.now(),lastHud=0,lastRender=0;
let simAcc=0,frameCount=0,frameTime=0,initialFrame=false,initialHud=false;
function loop(now){let raw=Math.max(0,now-last)/1000,dt=Math.min(.1,raw);last=now;pad19(dt);
 if(playing&&!paused&&!scene){frameTime+=raw;simAcc=Math.min(.10,simAcc+dt);while(simAcc>=1/30){update(1/30);simAcc-=1/30;if(paused||scene)break}}
 else{simAcc=0;if(scene){runScene(dt);frameTime+=raw}else if(!playing)elapsed+=Math.min(.05,dt)}
 if((!initialFrame&&playing&&!paused)||((scene||playing&&!paused)&&frameGate(now,lastRender))){render();initialFrame=true;lastRender=now;frameCount++}
 if(frameTime>=2.2||frameTime>.88&&frameCount<=4){fpsMeasured=Math.max(1,Math.min(60,Math.round(frameCount/Math.max(.01,frameTime))));if(auto16&&!aerial16&&p.car&&!scene&&!paused&&!document.hidden){
  slow16=fpsMeasured<9?slow16+frameTime:0;
  slowFrames19=slow16?slowFrames19+frameCount:0;if(slow16>=4.5&&slowFrames19>=5){aerial16=true;auto16=false;notify('Overhead camera · Tap TOP for 3D')}
 }
 const measured26=fpsMeasured*60/prefs26.fps;const floor=measured26<15?.36:graphics==='ULTRA'?.54:graphics==='HIGH'?.56:.58;qualityScale=!prefs26.adaptive?1:clamp(qualityScale+(measured26<6?-.42:measured26<20?-.16:measured26<48?-.09:measured26>=57?.035:measured26<55?-.025:0),floor,1);frameTime=0;frameCount=0}
 if(playing)mixStep14();if(!initialHud||playing&&now-lastHud>180){hud();initialHud=true;lastHud=now}requestAnimationFrame(loop)}
bind19();crewSetup19();requestAnimationFrame(loop);
