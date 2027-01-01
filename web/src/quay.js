'use strict';
// Market Street. One mipmapped atlas, no external images. Coordinates in pixels.
// Top quarter: two illuminated fascia designs. Middle: three bays each.
// Lower quarter: reclaimed wood, slate sidewalk, reflected street, door panel.
function atlas21(){
 const page=document.createElement('canvas');page.width=page.height=2048;
 const g=page.getContext('2d');
 let seed=341;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function gradient(x,y,w,h,colors,vertical=true){
  const a=g.createLinearGradient(x,y,vertical?x:x+w,vertical?y+h:y);
  colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));rect(x,y,w,h,a)
 }
 function text(t,x,y,font,c,max){
  g.textAlign='center';g.fillStyle=c;g.font=font;g.fillText(t,x,y,max)
 }
 function glow(x,y,r,color){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'rgba(255,160,50,0)');rect(x-r,y-r,r*2,r*2,a)
 }
 rect(0,0,2048,2048,'#182227');
 if(!g.createLinearGradient(0,0,1,1))return page;
 for(let store=0;store<2;store++){
  const y=store*256,ink=store?'#ffdda6':'#fff2c7';
  gradient(0,y,2048,256,store?['#342326','#75352a','#421917']:['#081f22','#194644','#072126']);
  for(let i=0;i<2048;i+=7)rect(i,y,2,256,'#030b0c33');
  for(let j of [15,239])rect(12,y+j,2024,3,'#ce9b58');
  for(let x of [140,1908]){
   for(let i=0;i<3;i++){
    g.beginPath();g.moveTo(x-75,y+108+23*i);g.bezierCurveTo(x-20,y+60+23*i,x+22,y+154+23*i,x+75,y+108+23*i);
    g.lineWidth=7;g.strokeStyle='#f2bd76';g.stroke()
   }
  }
  g.shadowColor='#ffad4b';g.shadowBlur=14;
  text(store?'DAYBREAK  MARKET':'COAST  PROVISIONS',1024,y+164,'bold 151px Georgia,serif',ink,1460);
  g.shadowBlur=0;
  text(store?'FRESH    /    LOCAL    /    DAILY':'G R O C E R Y     •     C O F F E E     •     D E L I',1024,y+212,'bold 30px sans-serif','#f0c18a',1340);
  const top=512+512*store;
  g.save();g.beginPath();g.rect(0,top,2048,512);g.clip();
  gradient(0,top,2048,512,['#241911','#91542d','#df9957','#5f3523','#211a17']);
  for(let x=0;x<2048;x+=19)rect(x,top,3,512,'#24100855');
  for(let x=0;x<2048;x+=340){
   gradient(x,top+106,329,338,['#29201c','#130e0d','#462a1c'],false);
   for(let h=0;h<4;h++){
    let y=top+186+h*82;
    for(let i=x+7;i<x+306;){
     const w=13+random()*22,H=32+random()*32;
     const shade=['#a64124','#d19b45','#557462','#a89c6c','#e1bc8c','#5b2d19','#a34121'][Math.floor(random()*7)];
     const neck=h%2===0;
     if(neck){rect(i+w*.33,y-H-11,w*.32,16,shade);rect(i+w*.33,y-H-12,w*.32,5,'#bf9257')}
     gradient(i,y-H,w,H,[shade,'#190f08'],false);
     rect(i+2,y-H*.76,w-4,H*.41,random()>.5?'#eac38f':'#713627');
     rect(i+3,y-H+2,2,H-5,'#fff6de55');rect(i+3,y-H*.59,w*.6,2,'#402a1a');
     i+=w+3
    }
    gradient(x,y,332,14,['#efbf82','#9f704c','#321b10','#140c08']);
   }
   rect(x,top+85,8,368,'#261915');
  }
  for(let x=162;x<2048;x+=341){
   rect(x,top,3,69,'#130e09');glow(x,top+105,156,'#ffae4677');
   g.beginPath();g.arc(x,top+93,44,Math.PI,2*Math.PI);g.fillStyle='#1d2522';g.fill();
   rect(x-43,top+92,86,5,'#fff5b8');glow(x,top+99,50,'#ffe6a6bb')
  }
  for(let x of [343,1357]){
   rect(x-118,top+122,236,148,'#bc8652');rect(x-111,top+129,222,134,'#172925');
   text(x<500?'FRESH':'LOCAL',x,top+193,'bold 46px Georgia,serif','#ffebbf',198);
   text(x<500?'ROASTED DAILY':'BAKERY',x,top+230,'bold 21px sans-serif','#d7ae7e',195)
  }
  gradient(0,top+405,2048,107,['#20120a00','#110e0b']);
  g.restore()
 }
 for(let i=0;i<512;i+=32){
  gradient(i,1536,32,512,['#342119','#915935','#66432e','#482515'],false);
  for(let j=0;j<55;j++)rect(i+random()*31,1536+random()*380,1,random()*120,'#ffd69c29')
 }
 rect(512,1536,512,512,'#858380');
 for(let i=0;i<512;i+=256)for(let j=0;j<512;j+=128){
  gradient(512+i,1536+j,256,128,['#444449','#8b8984','#999992','#83817f','#454549']);
  rect(515+i,1539+j,250,122,random()>.5?'#999993':'#8f8f8d')
 }
 gradient(1024,1536,512,512,['#6285ad','#edaf91','#705e65','#263233']);
 for(let x=1024;x<1536;x+=40){
  const y=1580+random()*203;
  rect(x,y,40,2048-y,'#192535');
  for(let k=y+9;k<1920;k+=19)if(random()>.45)rect(x+7,k,23,7,'#e5b985')
 }
 for(let x=0;x<2;x++){
  const u=1536+x*256;
  gradient(u,1536,256,512,['#315456','#132e32','#0d1c21']);
  for(let j of [20,233])rect(u+j,1540,3,500,'#a77e53');
  text(x?'07 — 22':'OPEN',u+128,1750,'bold 50px Georgia,serif','#ffe6b9',190);
  text(x?'DAILY':'24 HOURS',u+128,1793,'bold 24px sans-serif','#edbd73',179);
  rect(u+49,1818,158,2,'#d8ae6d');text('WELCOME',u+128,1868,'22px sans-serif','#f9ebd2',170)
 }
 const image=g.getImageData(0,0,2048,2048),data=image.data;
 for(let i=0;i<data.length;i+=4){const r=(random()-.5)*(i>12582912?36:14);data[i]+=r;data[i+1]+=r;data[i+2]+=r}
 g.putImageData(image,0,0);return page
}
const quay21=`
uniform sampler2D market21;
uniform vec3 viewer21;
vec3 marketFinish(vec3 raw21,vec3 pos,float dusk){
 vec2 uv=raw21.xy;
 float id=raw21.z;
 vec3 v=normalize(viewer21-pos);
 if(id<41.5){
  vec3 ink=texture2D(market21,vec2(uv.x,(clamp(uv.y,.01,.99)+floor(id+.5)-40.)*.125)).rgb;
  return ink*mix(vec3(1.04),vec3(.74,.78,.8),dusk)+smoothstep(.45,.98,ink.r)*vec3(.33,.18,.075)*dusk;
 }
 if(id<43.5){
  vec2 bay=clamp(uv+v.xy*vec2(.048,.13),.006,.994);
  vec3 shop=texture2D(market21,vec2(bay.x,.25+.25*(bay.y+floor(id+.5)-42.))).rgb;
  vec3 reflected=texture2D(market21,vec2(.501+.248*fract(pos.x*.033+v.x*.28),.752+.24*clamp(.52+v.y*.84,0.,1.))).rgb;
  float glare=.09+.54*pow(1.-abs(v.z),3.)+.1*(1.-dusk);
  return mix(shop*vec3(.99,.95,.89)*(.85+.24*dusk),reflected,glare)+vec3(.035,.052,.062);
 }
 if(id<44.5)return texture2D(market21,vec2(.002+.246*uv.x,.752+.246*uv.y)).rgb*(1.-.38*dusk);
 return texture2D(market21,vec2(.752+.125*(floor(id+.5)-45.)+.121*uv.x,.752+.246*uv.y)).rgb;
}
vec3 sidewalk21(vec3 c,vec3 pos,float dusk){
 if(pos.y<0.||pos.y>.19||pos.x<14.||pos.x>66.||pos.z<9.8||pos.z>17.2)return c;
 vec2 uv=fract(pos.xz*.22);
 vec3 stone=texture2D(market21,vec2(.25+.25*uv.x,.75+.25*uv.y)).rgb;
 float d=min(abs(pos.x-27.),abs(pos.x-53.));
 float edge=abs(pos.z-(pos.x<40.?17.24:16.6));
 float pool=exp(-.37*edge)*(.43+.57*pow(abs(cos(d*1.24)),6.));
 vec3 result=mix(c,stone*(.91-.53*dusk),.66)+vec3(1.,.58,.24)*pool*(.23+.68*dusk);
 return result*(.67+.33*smoothstep(.0,.85,edge));
}`;
let marketTexture21;
function marketBind21(program){
 if(!marketTexture21){
  const t=marketTexture21=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+4);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas21());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D)
 }
 gl.activeTexture(gl.TEXTURE0+4);gl.bindTexture(gl.TEXTURE_2D,marketTexture21);
 gl.uniform1i(gl.getUniformLocation(program,'market21'),4);
 gl.uniform3fv(gl.getUniformLocation(program,'viewer21'),camPos);gl.activeTexture(gl.TEXTURE0)
}
function face21(q,x0,y0,x1,y1,forward,id){
 for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
  vert([q.x-(i?x1:x0),j?y1:y0,q.fz-forward],[0,0,-1],[i,1-j,id])
}
function market21Store(q){
 const variant=q.id-108,frame=variant?'#482d26':'#152b2b',metal='#bd905c';
 const part=(u,y,v,w,h,d,c)=>box(q.x-u,y,q.fz-v,w,h,d,c);
 part(0,2.61,.08,23.78,1.79,.21,frame);
 face21(q,-11.76,2.74,11.76,4.28,.2,44);
 for(let k=-11;k<=11;k++)part(k,2.76,.22,.035,1.5,.055,frame);
 part(0,4.29,.18,23.8,.16,.42,frame);
 part(0,4.25,.25,23.78,.04,.32,metal);
 part(0,2.65,.77,23.7,.13,1.54,frame);
 part(0,2.78,1.47,23.7,.06,.18,metal);
 for(let k=-4;k<=4;k++)part(k*2.52,2.625,.9,.64,.03,.16,'#ffdb99');
 part(0,2.71,1.46,6.22,.89,.21,metal);
 face21(q,-3.045,2.77,3.045,3.54,1.58,40+variant);
 for(const s of [-1,1]){
  part(s*6.1,.02,.08,9.64,.37,.25,frame);
  face21(q,s<0?-10.9:1.3,.38,s<0?-1.3:10.9,2.59,.11,42+variant);
  for(let j=0;j<=6;j++){
   let x=s*(1.3+1.6*j);
   part(x,.35,.14,.074,2.29,.116,frame);
   part(x,.35,.21,.016,2.29,.018,metal)
  }
  for(let y of [.36,2.21,2.56])part(s*6.1,y,.148,9.68,.055,.132,frame);
  part(s*6.1,.325,.18,9.65,.04,.29,metal);
  part(s*11.38,.04,.106,.87,2.6,.34,'#afa28c');
  for(let i=1;i<=6;i++)part(s*11.38,i*.39,.281,.87,.014,.02,'#685e52')
 }
}
