'use strict';
// Local geometry in meters. All decorations use lot seeds, never the simulation RNG.
function avenues26(){
 for(const lane of roads){
  for(const vertical of [false,true]){
   const rect=(u,v,w,d,y,c)=>vertical?surface(lane+u-w/2,v-d/2,w,d,y,c):surface(v-d/2,lane+u-w/2,d,w,y,c);
   const curb=(u,v,d)=>vertical?box(lane+u,.044,v,2,.119,d,C.side):box(v,.044,lane+u,d,.119,2,C.side);
   for(let i=0;i<=roads.length;i++){
    const lo=i?roads[i-1]+9:-260,hi=i<roads.length?roads[i]-9:260;
    const span=hi-lo,mid=(lo+hi)*.5;
    rect(0,mid,18,span,.09,C.road);
    for(let k of [-1,1]){
     // East-west walks own each corner. North-south walks end flush.
     const cut=vertical?2:0;
     curb(k*10,mid,span-cut*2);
     rect(k*8.93,mid,.14,span,.101,'#6d7474');
     rect(k*7.97,mid,.105,span,.108,'#cfceba');
     for(let a=lo+3;a<hi-3;a+=7){
      rect(k*.184,a,.106,3.92,.105,C.yellow);
      rect(k*4.17,a,.1,2.74,.104,C.paint);
      if(!vertical)rect(k*.187,a+2.71,.11,.18,.11,'#f7df9d')
     }
     if(span<30)continue;
     const drain=mid+17*k;
     rect(k*8.54,drain,.56,1.36,.106,'#202830');
     for(let n=-3;n<=3;n++)rect(k*8.54,drain+n*.176,.5,.059,.116,'#616663');
     rect(k*6.28,mid+9*k,2.7,4.65,.096,'#333e47');
     rect(k*6.26,mid+9*k,2.51,4.47,.103,'#444d53');
     rect(k*3.61,k===1?lo+3.72:hi-3.72,6.97,.33,.112,C.paint)
    }
   }
  }
  for(const cross of roads){
   surface(lane-9,cross-9,18,18,.09,C.road);
   for(let k of [-1,1])for(let n=-7;n<=7;n+=2){
    surface(lane+n-.52,cross+k*10.52-1.13,1.04,2.26,.114,C.paint);
    surface(lane+k*10.52-1.13,cross+n-.52,2.26,1.04,.114,C.paint)
   }
   if(Math.abs(lane)<240&&Math.abs(cross)<240){
    lamp(lane+11,cross+11);
    box(lane-10,.1,cross-10,.18,3.5,.18,'#354a4e');
    box(lane-10,3.1,cross-10,.5,1,.32,'#25363b')
   }
  }
 }
}
function envelope26(q,piece,front,span,depth){
 const {seed,h,style}=q,edge=span*.475,metal='#666e71',sand='#dacdb3',rail='#304654';
 if(!q.core||noGpu20)return;
 if(style==='office'){
  const count=seed%3+4;
  for(let k=0;k<=count;k++){
   const u=span*(k/count-.5);
   piece(u,.2,.18,.23,h-.13,.46,seed%2?sand:rail)
  }
  const y=h+.3;
  if(seed%3!==0){
   piece(-span*.18,y,-depth*.49,span*.37,2.4,depth*.55,rail);
   piece(-span*.18,y+2.4,-depth*.49,span*.4,.16,depth*.58,sand);
   for(let k=0;k<4;k++)front(-span*.18,y+.42+k*.44,-depth*.21,span*.32,.12,metal)
  }
  for(let y=6.8;y<h;y+=9.9)piece(0,y,.23,span+.13,.18,.55,rail)
 }else if(style==='duplex'||style==='villa'){
  for(let k of [-1,1]){
   piece(k*edge,.2,.096,.092,h-.11,.14,metal);
   piece(k*edge,h-.17,.18,.14,.17,.32,metal)
  }
  piece(edge*.81,.68,.14,.47,.63,.22,rail);
  front(edge*.81,.87,.26,.29,.16,'#b4c3be');
  piece(0,h-.1,.18,span+.62,.12,.38,sand)
 }else{
  for(let k of [-1,1])piece(k*edge,.15,.21,.35,h-.09,.45,seed%3?sand:rail);
  const top=h+.31;
  piece(-edge*.52,top,-depth*.46,2.48,1.58,2.32,metal);
  for(let j=0;j<4;j++)front(-edge*.52,top+.25+.3*j,-depth*.46+1.18,2.19,.107,rail);
  if(h>6){
   const floors=Math.round((h-1.02)/3.3);
   for(let j=1;j<floors;j++){
    const y=1.02+(h-1.02)*j/floors;
    if(q.shop){
     piece(0,y-.12,.28,span+.17,.17,.63,sand);
     if(seed%2){
      piece(0,y+.05,.65,span*.86,.11,1.34,rail);
      front(0,y+.17,1.31,span*.86,.69,'#345369');
      piece(0,y+.86,1.31,span*.86,.063,.09,sand)
     }
    }else for(let s of [-1,1])piece(s*span*.36,3.35+(j-1)*3.2,1.16,.077,.87,.084,metal)
   }
  }
 }
}
// Projecting window cases. Fixed inventory, cached independently of room contents.
const cases26=new Map();
function display26(q){
 if(cases26.has(q))return cases26.get(q);
 const old=vertices;vertices=[];
 const wood='#865634',frame='#223236',lit=lampColor10('#ffdc96'),ivory='#efe6cd';
 const B=(u,y,z,w,h,d,c)=>block18(q,u,y,-z,w,h,d,c);
 // Packages never show their backs or bottoms inside the display cases.
 const item=(u,y,z,w,h,d,c)=>{
  const vertex=(a,b,k)=>{const t=coords18(q,u+a*w*.5,-z-k*d*.5);return [t.x,y+h*b,t.z]};
  const A=vertex(-1,0,1),B=vertex(1,0,1),C=vertex(1,1,1),D=vertex(-1,1,1);
  quad(A,B,C,D,q.axis?[q.side,0,0]:[0,0,q.side],c);
  if(!d)return;
  const L=vertex(-1,1,-1),R=vertex(1,1,-1);
  quad(D,C,R,L,[0,1,0],c);
  quad(A,D,L,vertex(-1,0,-1),q.axis?[0,0,-1]:[-1,0,0],c);
  quad(B,C,R,vertex(1,0,-1),q.axis?[0,0,1]:[1,0,0],c)
 };
 const W=q.width18*.46-1.3;
 for(const sign of [-1,1]){
  const center=sign*(1.3+W/2);
  B(center,.35,.326,W,.095,.51,wood);
  B(center,2.47,.32,W,.083,.49,frame);
  for(let j=0;j<3;j++){
   const x=center+(j-1)*W/3,w=W/3;
   B(x,2.418,.42,w*.67,.049,.15,lit);
   B(x-w*.5,.44,.535,.05,2.03,.074,frame);
   if(q.shop.kind==='wardrobe'){
    B(x,2.136,.382,w*.83,.036,.04,wood);
    for(let k=-1;k<=1;k++){
     let a=x+k*w*.258,c=[ivory,'#a34f43','#538985','#47609c'][(q.seed+j+k+1)%4];
     B(a,1.91,.41,.04,.23,.04,frame);
     B(a,1.18,.41,.47,.74,.136,c);
     for(let t of [-1,1])B(a+t*.29,1.62,.41,.135,.28,.14,c);
     B(a,1.81,.49,.156,.11,.035,frame)
    }
   }else if(q.venue26?.id===79){
    B(x,.52,.38,.24,1.62,.26,ivory);
    for(let k=0;k<6;k++)B(x,.56+k*.26,.38,.26,.13,.28,k%2?'#305983':'#be4038')
   }else{
    for(let row=0;row<2;row++){
     let y=.51+row*.62;
     B(x,y,.371,w*.92,.058,.34,wood);
     for(let k=-2;k<=2;k++){
      let u=x+w*k*.156,c=['#b45234','#737832','#dfb55a','#b67956','#498777'][(q.seed+k+row+j+2)%5];
      let h=.23+.042*((q.seed+k+3+j*7)%4);
      item(u,y+.058,.36,.224,h,.217,c);
      item(u,y+.13,.482,.164,.084,0,ivory);
      if(row===1)item(u,y+h+.058,.36,.103,.083,.108,c)
     }
    }
   }
  }
  B(center+W*.5,.44,.535,.053,2.03,.074,frame)
 }
 const data=new Float32Array(vertices);vertices=old;
 if(cases26.size>=12)cases26.delete(cases26.keys().next().value);
 cases26.set(q,data);return data
}

function sole26(q){
 if(indoor18(q))return .154;
 if(Math.abs(q.x)>260||Math.abs(q.z)>260)return .035;
 const r=Math.min(Math.abs(q.x-Math.round(q.x/80)*80),Math.abs(q.z-Math.round(q.z/80)*80));
 return r<=9?.09:r<=11?.163:.12
}

const settings26=[
 ['scale','Resolution ceiling',[65,80,90,100],100,'%'],
 ['adaptive','Adaptive resolution',[true,false],true],
 ['fov','Field of view',['Auto',55,65,75,85,95],'Auto'],
 ['shadow','Building shadows',[true,false],true],
 ['mirror','Planar reflections',[true,false],true],
 ['distance','Window displays',[0,22,38,55],38,' m'],
 ['weather','Rain detail',[1,2,4],2,'×'],
 ['fps','Frame cap',[30,60],60,' fps']
];
function decode26(data){
 const result={};
 for(const [k,,values,d] of settings26)result[k]=values.includes(data?.[k])?data[k]:d;
 return result
}
let prefs26=decode26();
try{prefs26=decode26(JSON.parse(localStorage.getItem('harbor-view26')))}catch{}
function edit26(out){
 let draft={...prefs26};
 function show(){
  out.innerHTML='<h2>Display</h2><p>Low quality and automatic fallback skip building shadow maps, 3D window cases and planar reflections. Resolution follows the current preset and device limit.</p>'+
   settings26.map(([k,label,,,unit])=>panelButton('opt26'+k,label+' · '+(typeof draft[k]==='boolean'?draft[k]?'On':'Off':draft[k]+(unit||'')))).join('')+
   panelButton('apply26','Apply')+panelButton('reset26','Reset choices')+panelButton('cancel26','Cancel');
  for(const [k,,values] of settings26)$('opt26'+k).onclick=()=>{
   draft[k]=values[(values.indexOf(draft[k])+1)%values.length];show();$('opt26'+k).focus?.({preventScroll:true})
  };
  const leave=()=>openPanel(online19?'crew19':'settings');
  $('apply26').onclick=()=>{
   prefs26=decode26(draft);qualityScale=1;frameCount=frameTime=0;
   try{localStorage.setItem('harbor-view26',JSON.stringify(prefs26))}catch{notify('Display options active for this session only')}
   leave()
  };
  $('cancel26').onclick=leave;
  $('reset26').onclick=()=>{draft=decode26();show()}
 }
 show()
}
function showers26(visible){
 const count=graphics==='LOW'||qualityScale<.56?1:prefs26.weather;
 for(let i=0;i<count;i++)for(const a of rainDrops){
  let x=p.x+((a.x+72+i*13.3)%48)-24,z=p.z+((a.z+72+i*17.31)%48)-24;
  const y=(a.y+5.762*i)%18;
  if(!visible({x,z},1,34))continue;
  const top=rainSurface27(x,z);if(y<top)continue;
  const drift=weather==='STORM'?.17:.058;
  tri([x,y,z],[x+.014,y,z+.014],[x+drift,y+.45,z+.064],[0,1,0],'#b4cad4');
  if(y-top<.49&&i&&Math.abs(x-p.x)<13&&Math.abs(z-p.z)<13){
   const h=top+.015+.13*(y-top);
   tri([x-.063,h,z],[x,h+.082,z+.04],[x+.07,h,z],[0,1,0],'#b2c9da')
  }
 }
}
