'use strict';
const marques=[
'Aurel hsfsucfgrf Aven-S3 Aven-S5 Rhein-7 Quell-4 Quell-6 Velarion Sportline-8 R10-Apex Touring-5 Volt-GT',
'Bayerwerk hcsfslsugc B1 B2-Sport B3 B4-CS B5 B7-L BX3 BX6 B8-Track Zein',
'Falkenroth ssfluvrcmg Crest Ritter Kroner Kroner-L Alpen Dorf Taler Glanz Klassik Blitz',
'Steinmark ccggfsuumf Spire Roth Stern Stern-RS Bern Altair Eiger Eiger-S Targan Voltaris',
'Ravello hccggmgfsu Lago Faro Aquila Strada Vespro Oro Giro Rossa Corrado Sereno',
'Kestrel hcsflusmrl Finch Heron Osprey Warden Crown Centaur Regent Merlin Tern Alder',
'Vandor hhrusvtvuf Sprint Larch Estate Cross City Cargo Ranger-4 Metro Ridge Lane',
'Shinkai hhscrcugvf Pico Kiri Ame Kaze Sora Ginga Komodo Sumi Tsuki Tora',
'Tatsuno hssuuvctgl Koi Edo Aki Rei Shio Nami Rai Mori Hoshi Nikko',
'Hanul hhfsrcflvu Core Orbit Skyvia Eon Wave Zephyr Pulse Polar Lift Trail',
'Ironvale mmttuutvts Slate Vandal Bison Bison-X Timber Mast Bulwark Atlas Dune Drop',
'Redmont hcmmgstvru Dash Pennant Dagger Viperine Wraithline Mill Haul Courier Marsh Fork',
'Cassidy ssllmucrmu Verve Capitol Mayfair Broadway Cabrillo Harbor Senator Swell Deluxe Summit',
'Nordhavn hsrrsuuvlf N2 N3 N4 N5 N6 Storm Pine Fjord Glacier Aurora',
'Solenne hhsscrfuvg Miniere Citronne Dauphin Marais Bleu Alto Essence Voyage Soleil Azur'
].map(v=>v.split(' '));
const bodies={h:['Hatchback',4.04,1.78,1.47,147],s:['Sedan',4.72,1.85,1.45,218],l:['Limousine',5.32,1.96,1.5,363],f:['Fastback',4.83,1.93,1.39,320],u:['SUV',4.92,1.99,1.82,292],c:['Coupe',4.44,1.87,1.32,335],g:['Supercar',4.59,2.03,1.15,608],r:['Wagon',4.86,1.89,1.54,251],t:['Pickup',5.48,2.09,1.88,350],v:['Van',5.19,2.01,2.12,188],m:['Muscle',4.95,1.97,1.36,427]};
const paints=['#b42d36','#2d5e99','#aebcc2','#242d39','#edefeb','#ed752d','#28766f','#713978','#efc450','#637356','#76afce','#873c32'];
const fleet=marques.flatMap(([make,codes,...names],brand)=>names.map((name,j)=>{
 const id=brand*10+j,k=codes[j],[type,L,W,H,power]=bodies[k],n=i=>((id*37+i*83+brand*i*43+j*i*19)%157)/157;
 const mass=Math.round(L*W*H*104+95+n(7)*226),hp=Math.round(power*(.84+n(3)*.35+j*.018+(brand<5?.18:0))),ratio=hp/mass;
 return {id,make,name:make+' '+name.replaceAll('-',' '),brand,k,type,kind:'uvt'.includes(k)?'truck':'cfgm'.includes(k)?'coupe':'sedan',
 l:L+.36*(n(2)-.5),w:W+.12*(n(5)-.5),h:H+.09*(n(6)-.5),mass,hp,max:Math.min(89,31+112*ratio),accel:4.3+ratio*23,grip:('tuv'.includes(k)?.81:1)+n(8)*.12,drive:'utvr'.includes(k)||!brand?'AWD':'hs'.includes(k)&&brand>4?'FWD':'RWD',
 price:id?Math.round(hp*(brand<6?.32:.22)*(k==='g'?1.6:1))*50:0,paint:paints[(id*7+brand)%paints.length],ax:L*(.284+n(11)*.034),roof:n(13),nose:n(17)}
}));
const allRides=fleet.concat(['Aurel Strix','Bayerwerk Tour','Ravello Lido','Solenne Sillage'].map((name,i)=>({id:150+i,type:i<2?'Motorcycle':'Speedboat',name,price:1200+i*800,k:i<2?'bike':'boat',kind:i<2?'bike':'boat',w:[.72,.85,2.34,2.55][i],h:[1.18,1.34,1.6,1.8][i],l:[2.12,2.34,5.7,6.42][i],max:[64,58,33,42][i],accel:11-i,grip:i<2?1.22:.58,drive:i<2?'RWD':'Jet',hp:[128,152,290,420][i],mass:[203,268,1430,1680][i],paint:paints[i+4]})));
let serial9=0;
// Crew-only chassis tunes stay outside the campaign dealership and save IDs.
const crewRides24=[
 {...fleet[33],id:154,name:'Steinmark Tide RS',hp:480,max:75,accel:12,grip:1.08,drive:'AWD'},
 {...fleet[25],id:155,name:'Falkenroth Breaker',hp:320,max:52,accel:7.2,grip:.88,drive:'AWD'},
 {...fleet[45],id:156,name:'Ravello Tempest',hp:570,max:85,accel:14,grip:1.02,drive:'RWD'},
 {...fleet[0],id:157,name:'Aurel Shoal Rally',paint:'#94cbb8',hp:265,accel:10.8,grip:1.27,max:56,drive:'AWD',roof:.18},
 {...fleet[17],id:158,name:'Bayerwerk Ridge Tour',paint:'#a9482c',hp:348,accel:8.5,grip:.99,max:66,drive:'AWD',roof:.78},
 {...fleet[15],id:159,name:'Bayerwerk Nightline',paint:'#363b62',hp:414,accel:9.9,grip:1.07,max:74,drive:'RWD',nose:.23}
];
const ride24=id=>allRides[id]||crewRides24[id-154];
const modelFor=q=>ride24(q?.modelId);
function assignModel(q,id){let pool=fleet.filter(m=>m.kind===q.kind),m=ride24(id)||pool[(++serial9*17)%pool.length]||fleet[1];q.modelId=m.id;q.kind=m.kind;return q}
function coachwork(m,paint,wheel,damage=0,performance=0,fine=true,levels=cleanDamage22){
 const {w,l,h,k,brand:b,ax}=m,X=w/2,Z=l/2,rimCol=wheel==='dark'?'#434859':'#c5cfd3',trim='#13191f',steel='#a9b8c0',glass='#203b52',rod=(a,d,r,c)=>tube(a,d,r,r,c);
 function panel(a,d,e,f,col,out){
  let n=norm(cross(d.map((v,i)=>v-a[i]),e.map((v,i)=>v-a[i])));if(dot(n,out)<0)n=n.map(v=>-v);quad(a,d,e,f,n,col)
 }
 function rim(x,y,z,s,r){
  if(vertices.wheels)vertices.wheels.push({start:vertices.length,x,y,z,r});
  const seg=fine?22:10,U=k==='bike'?.095:.135,pt=(u,R,t)=>[x+s*u,y+R*Math.sin(t),z+R*Math.cos(t)];
  for(let i=0;i<seg;i++){
   let a=TAU*i/seg,d=TAU*(i+1)/seg,n=[0,Math.sin((a+d)/2),Math.cos((a+d)/2)];
   quad(pt(-U,r,a),pt(U,r,a),pt(U,r,d),pt(-U,r,d),n,'#111519');
   for(let dir of k==='bike'?[1,-1]:[1]){
    let u=dir*U,t=u*1.12,N=[s*dir,0,0];
    quad(pt(u,r,a),pt(t,r*.73,a),pt(t,r*.73,d),pt(u,r,d),N,'#20232a');
    tri(pt(t,0,0),pt(t,r*.73,a),pt(t,r*.73,d),N,fine?'#30343b':rimCol);
    if(fine&&dir===1){
     quad(pt(t*1.006,r*.26,a),pt(t*1.006,r*.54,a),pt(t*1.006,r*.54,d),pt(t*1.006,r*.26,d),N,'#697177');
     if(i%2===0)quad(pt(t*1.012,r*.82,a),pt(t*1.012,r*.885,a),pt(t*1.012,r*.885,d),pt(t*1.012,r*.82,d),N,'#303139')
    }
    if(fine)quad(pt(t,r*.73,a),pt(t*1.035,r*.65,a),pt(t*1.035,r*.65,d),pt(t,r*.73,d),N,rimCol)
   }
  }
  if(!fine){if(vertices.wheels)vertices.wheels.at(-1).end=vertices.length;return}
  for(let i=0;i<5+m.id%5;i++){let a=i*TAU/(5+m.id%5),t=U*1.14;
   quad(pt(t,r*.11,a-.32),pt(t,r*.68,a+.06),pt(t,r*.68,a+.23),pt(t,r*.11,a+.3),[s,0,0],rimCol)}
  rod([x,y,z],[x+s*U*1.25,y,z],r*.15,rimCol);if(vertices.wheels)vertices.wheels.at(-1).end=vertices.length
 }
 if(k==='bike'){
  let a=l*.34;
  for(let s of [-1,1]){rim(0,.37,s*a,1,.305);rod([s*.125,.37,a],[s*.125,1.12,a-.3],.034,steel);rod([s*.12,.37,-a],[s*.12,.64,.2],.047,trim)}
  box(0,.34,.02,.4,.44,.58,trim);orb(0,.88,.18,.27,.24,.39,paint,10);box(0,.78,-.38,.38,.12,.61,trim);rod([-.38,1.13,.39],[.38,1.13,.39],.039,trim);orb(0,1.03,.54,.17,.15,.14,lampColor10('#fff5dc'));box(0,.83,-.72,.22,.08,.07,lampColor10('#fe362a'));
  if(m.id===151)for(let s of [-1,1])box(.27*s,.53,-.5,.23,.32,.48,paint);return
 }
 if(k==='boat'){
  let a=[[-1,.89,.66],[-.35,1,.76],[.46,.91,.8],[.88,.48,.91],[1,.036,1.02]];
  for(let i=1;i<a.length;i++)for(let s of [-1,1]){
   let P=(j,f,t)=>[s*X*a[j][1]*f,t*a[j][2]-.1,Z*a[j][0]];
   panel(P(i-1,.65,-.4),P(i,.65,-.4),P(i,1,1),P(i-1,1,1),paint,[s,0,0]);
   panel(P(i-1,1,1),P(i,1,1),P(i,1,1.15),P(i-1,1,1.15),'#eeeeee',[s,0,0]);
   panel(P(i-1,1,1.15),P(i,1,1.15),P(i,0,1.15),P(i-1,0,1.15),'#dddbca',[0,1,0])
  }
  box(0,.04,-Z,w*.85,.62,.18,paint);box(0,.82,l*.16,w*.76,.44,.11,glass);box(0,.74,-.66,w*.69,.53,.26,'#f7efdb');box(0,.08,-Z-.16,.46,.68,.38,trim);return
 }
 const long='uvrh'.includes(k),sport='gcf'.includes(k),pick=k==='t',low=k==='g',tall='tuv'.includes(k);
 let belt=h*(tall?.59:low?.65:.615),bottom=tall?.28:.185,r=tall?.394:low?.312:.335;
 let back=pick?-.23:long?-.916:low?-.73:-.65-m.roof*.1,A=back+(long?.084:pick?.036:low?.47:.19)+m.roof*.064,B=(k==='v'?.56:low?.072:k==='m'?.026:.16)+m.nose*.105,wind=B+(low?.44:k==='v'?.19:sport?.305:.245);
 let dent=0,nose=.77+m.nose*.08;
 const rows=[[-1,.84,.82],[-.971,.95,.96],[-.865,1,1],[-ax/Z,1.01,1.02],[-.27,.991,1],[.1,.987,.994],[ax/Z,1.01,.978],[.84,.986,.94],[.965,.903,nose+.06],[1,.77,nose]];
 function section(j,s){
  let [t,wid,bh]=rows[j],x=X*wid*s,y=belt*bh,z=t*Z-Math.max(0,t-.68)*dent/.32;
  return [[x*.84,bottom,z],[x*.963,bottom+.09,z],[x,.68*y,z],[x*.995,.91*y,z],[x*.935,y,z],[x*.76,y+.045,z],[0,y+.06,z]]
 }
 for(let s of [-1,1]){
  for(let i=1;i<rows.length;i++){let a=section(i-1,s),d=section(i,s);
   for(let j=0;j<6;j++)panel(a[j],d[j],d[j+1],a[j+1],j===0?trim:paint,[s,j>=4?1:0,0])}
  for(let end of [1,-1]){
   let z=end>0?Z-dent:-Z,F=end>0,y=belt*(F?nose:.82),a=section(F?9:0,s);
   for(let i=0;i<5;i++)panel(a[i],a[i+1],[0,a[i+1][1],z],[0,a[i][1],z],paint,[0,0,end]);
   let top=y*.93,ht=.073+(b%3)*.022,inner=X*(.32+.018*(b%7)),outer=X*.75,P=(x,v)=>[s*x,v,z+end*.018];
   panel(P(inner,top-ht),P(outer,top-ht*.53),P(outer,top+.026),P(inner,top),trim,[0,0,end]);
   for(let n=0;n<1+(b%2);n++){let v=top-.026-n*.04;rod(P(inner+.018,v),P(outer,v+.024),.017,levels[F?0:1]>48?'#383e42':F?lampColor10('#f5faff'):lampColor10('#fc2230'))}
   if(F){let width=inner-.04,G=(u,v)=>[s*u,v,z+.012];
    panel(G(b===1?.033:0,bottom+.13),G(width*.85,bottom+.13),G(width,y*.958),G(b===1?.033:0,y*.958),trim,[0,0,1]);
    if(fine)for(let i=1;i<7;i++){
     if(b%3===1)box(s*i*width*.12,bottom+.146,z+.02,.014,Math.max(.05,y*.94-bottom-.16),.012,'#67727b');
     else box(s*width*.43,bottom+.134+(y*.94-bottom-.15)*i/7,z+.019,width*.85,.009,.011,'#53606a')
    }
    if(levels[0]<70)box(s*X*.578,bottom+.093,z+.012,X*.32,.103,.023,trim)
   }else if(fine)rod([s*X*.61,bottom+.079,z],[s*X*.61,bottom+.079,z-.077],.052,steel)
  }
  for(let v of [-ax,ax])rim(s*X*.965,r+.075,v,s,r);
  let E=(t,u,v)=>[s*X*u,v,t*Z],a=E(back,.884,belt+.03),d=E(wind,.871,belt+.024),e=E(A,.733,h-.037),f=E(B,.738,h-.04);
  const panes=panes27(m,s);
  window27(panes[2],levels[s<0?2:3],fine,[s,0,0],panel,glass);
  window27(panes[1],levels[1],fine,[0,.4,-1],panel,glass);
  window27(panes[0],levels[0],fine,[0,.55,1],panel,glass);
  if(fine){
   // Crown the roof with tangent-matched bands along the windscreen edge.
   const roof=(u,v)=>[s*X*(.733+.005*v)*u,h-(.037+.003*v)*u+.048*(1-u*u)*Math.sin(v*PI),lerp(A,B,v)*Z];
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const u=i/4,v=j/4;
    panel(roof(u,v),roof(u+.25,v),roof(u+.25,v+.25),roof(u,v+.25),performance>=2?trim:paint,[0,1,0])
   }
   for(const axle of [-ax,ax]){
    const arc=(theta,offset,lip)=>[s*(X+offset),r+.075+Math.sin(theta)*(r+lip),axle+Math.cos(theta)*(r+lip)];
    for(let i=0;i<14;i++){
     const u=(i/14*1.128-.064)*PI,v=((i+1)/14*1.128-.064)*PI;
     panel(arc(u,.041,.03),arc(v,.041,.03),arc(v,.032,.077),arc(u,.032,.077),tall?trim:paint,[s,0,0]);
     panel(arc(u,.032,.077),arc(v,.032,.077),arc(v,-.023,.095),arc(u,-.023,.095),paint,[s,.65,0])
    }
   }
   if(levels[1]<50){
    const stripe=lampColor10('#e23b2f');
    if(sport||m.id%3===0)box(s*X*.21,belt*.76,-Z-.031,X*.42,.026,.016,stripe);
    box(s*X*.34,bottom+.15,-Z-.033,.043,.036,.018,lampColor10('#f3d89e'))
   }
  }else panel(e,f,[0,h,B*Z],[0,h,A*Z],performance>=2?trim:paint,[0,1,0]);
  if(fine){
   const hip=E((A+B)*.51,1.004,belt*.92);
   if(!sport&&!pick)rod(hip,E((A+B)*.51,.987,bottom+.1),.008,trim);
   rod(E(-.54,.994,bottom+.098),E(.54,.994,bottom+.098),.014,steel);
   if(levels[0]<50){
    rod(E(wind-.026,.63,belt+.082),E(wind-.097,.088,belt+.044+(h-belt)*.097/(wind-B)),.014,trim);
    box(s*X*.5,bottom+.034,Z+.069,.23,.033,.034,lampColor10('#ffe6a5'))
   }
   if(levels[1]<50)for(let n=0;n<3;n++)box(s*(.39+n*.065),bottom+.02,-Z-.069,.023,.069,.091,trim)
  }
  rod(a,e,.041,paint);rod(f,d,.039,paint);rod(e,f,.036,paint);rod(a,d,.013,steel);
  if(!sport)rod(E((A+B)*.52,.89,belt),E((A+B)*.52,.747,h-.036),.041,trim);
  if(long&&fine)rod(E(A+.05,.59,h+.026),E(B-.08,.59,h+.026),.018,steel);
  if(pick){box(0,belt+.064,-Z*.59,w*.82,.04,l*.335,'#292e31');box(X*.84*s,belt+.04,-Z*.59,.125,.14,l*.35,paint)}
  if(fine){box(X*.997*s,belt*.813,-.05,.036,.032,.175,steel);if(!sport&&!pick)box(X*.996*s,belt*.814,-.86,.04,.032,.172,steel);
   rod(E(wind-.06,.86,belt+.06),E(wind-.11,1.08,belt+.14),.032,trim);if(levels[s<0?2:3]<70)orb(s*X*1.067,belt+.15,(wind-.108)*Z,.119,.069,.112,paint,7)}
 }
 for(let side of [-1,1])if(levels[side>0?0:1]<70)box(0,bottom+.02,side*(Z+.014),w*.87,.085,.09,trim);
 if(levels[1]<70)box(0,bottom+.11,-Z-.026,.45,.117,.03,'#dfded4');box(0,belt*.738,Z-dent+.03,.113,.074,.023,steel);
 if(m.id===157&&levels[0]<50){
  for(const i of [-3,-1,1,3])rod([i*.115,belt*.82,Z],[i*.115,belt*.82,Z+.074],.095,'#f6d999')
 }
 if(m.id===158){
  for(const i of [-1,1])box(i*w*.26,h-.02,-.18,.052,.12,l*.43,steel);
  box(0,h+.085,-.2,w*.58,.19,l*.41,trim)
 }
 if(m.id===159)for(const i of [-1,1])box(i*(X-.012),belt*.8,0,.032,.043,l*.56,steel);
 if(low||performance>=2){for(let s of [-1,1])box(s*.48,belt*.98,-Z*.866,.045,.20,.093,trim);box(0,belt*.98+.18,-Z*.866,w*.93,.047,.215,trim)}
}

// Only cache meshes of models actually drawn, with cheaper geometry in traffic.
const meshes=new Map();
function mesh9(m,col,wheel,damage,level,detail,condition=cleanDamage22){
 const levels=condition.map(v=>Math.floor(v/10)*10);
 let key=[m.id,col,wheel,levels.join(','),level,detail].join(':');
 if(!meshes.has(key)){let prev=vertices;vertices=[];vertices.wheels=[];let pigment=color(col).slice();pigment[0]=-Math.max(.001,pigment[0]);coachwork(m,pigment,wheel,damage,level,detail,levels);
  if(meshes.size>=32)meshes.delete(meshes.keys().next().value);let data=new Float32Array(vertices);data.wheels=vertices.wheels;deform22(data,m,levels);meshes.set(key,data);vertices=prev}
 return meshes.get(key)
}
function drawRide(q){
 const m=modelFor(q),c=Math.cos(q.a),s=Math.sin(q.a),rock=q.kind==='boat'?Math.sin(elapsed*2.2)*.056:0;
 const a=mesh9(m,q.col,q.wheel,q.damage,q===personalRide?vehicleLevel:0,dist(q,p)<17||q===p.car,zones22(q));
 if(q.kind!=='boat')shadowEllipse(q.x,q.z,m.w*.685,m.l*.587,q.a);
 let iWheel=0,wh=a.wheels[0],spin=q.rot9||0,cv=Math.cos(spin),sv=Math.sin(spin),sw=Math.sin((q.steer||0)*.44),cw=Math.cos((q.steer||0)*.44);
 for(let i=0;i<a.length;i+=9){
  let x=a[i],y=a[i+1],z=a[i+2],r=q.roll||0,nx=a[i+3],ny=a[i+4],nz=a[i+5];
  if(wh&&i>=wh.end)wh=a.wheels[++iWheel];
  let tyre=wh&&i>=wh.start;
  if(tyre){
   let u=y-wh.y,v=z-wh.z;const d=zones22(q);if(d[wh.x<0?2:3]>65){u*=.75;v*=.85;}y=wh.y+u*cv-v*sv;z=wh.z+v*cv+u*sv;
   const spun=ny*cv-nz*sv;nz=nz*cv+ny*sv;ny=spun;
   if(wh.z>0){const steered=nx*cw+nz*sw;nz=nz*cw-nx*sw;nx=steered;u=x-wh.x;v=z-wh.z;x=wh.x+cw*u+sw*v;z=wh.z+cw*v-sw*u}
  }
  if(q.kind==='bike')x-=(y-.31)*r;
  const soil=q.grime26&&a[i+6]<0?q.grime26*clamp(1.16-y,0,.85):0;
  vertices.push(q.x+x*c+z*s,y+rock+(tyre?0:(q.suspension||0)+x*r+z*(q.pitch||0)),q.z-x*s+z*c,nx*c+nz*s,ny,nz*c-nx*s,lerp(a[i+6],-.41,soil),lerp(a[i+7],.315,soil),lerp(a[i+8],.206,soil))
 }
 if((q.kind==='bike'||q.kind==='boat')&&q.owner){
  let y=q.kind==='bike'?.88:.96,P=(u,v,t)=>[q.x+u*c+t*s,y+v,q.z-u*s+t*c],o=q.owner;
  tube(P(0,0,-.2),P(0,.48,.05),.15,.2,o.shirt);orb(...P(0,.67,.12),.145,.174,.16,q.kind==='bike'?'#282c33':o.skin);
  for(let t of [-1,1]){tube(P(.16*t,.43,.05),P(.27*t,.24,.42),.068,.05,o.shirt);tube(P(.15*t,0,-.22),P(.23*t,-.27,.15),.11,.09,o.pants);tube(P(.23*t,-.27,.15),P(.22*t,-.54,-.11),.09,.067,o.pants)}
 }
}
let garage9={},demo9=null,selection9=7,filter9='All',color9=null,alloy9='silver',angle9=.92,studio9=null;
function storeGarage(){
 if(personalRide){let q=personalRide;garage9[q.modelId]={col:q.col,wheel:q.wheel||'silver',level:vehicleLevel,fuel:q.fuel,damage:q.damage,crush22:zones22(q).slice()}}
 return garage9
}
function loadGarage(s){
 garage9=s.garage9||{};if(personalRide){let v=s.living.personalRide;if(modelFor(v))assignModel(personalRide,v.modelId);let spec=garage9[personalRide.modelId];if(spec){personalRide.col=spec.col;personalRide.wheel=spec.wheel}storeGarage()}
}
function berth9(){
 for(let z of [0,38,74,-40,-117,184,-185])if(!cars.some(q=>q.kind==='boat'&&Math.abs(q.z-z)<9))return {x:324,z,a:0};
}
function spawnPoint9(m){
 if(m.kind==='boat')return berth9();
 for(let radius of [5,8,12,16,22,31,40])for(let i=0;i<20;i++){
  let a=i*PI/10+p.a,x=p.x+radius*Math.sin(a),z=p.z+radius*Math.cos(a);
  let q={x,z,a:p.a,kind:m.kind,modelId:m.id};
  if(!worldSolid(q,x,z)&&!solidBodies(q).some(o=>contactDepth(q,o)>0))return q
 }
}
function dispatch9(id,test=false,col,alloy){
 let m=allRides[id];if(!m)return false;
 const fail=s=>{if($('sale9'))$('sale9').textContent=s;return false};
 if(interior||missionStage||sideJob||heat||report||scene||p.car)return fail('Go on foot outdoors in free roam, with no active jobs or police alerts.');
 if(demo9?.owner||personalRide?.owner)return fail('Switch to your other character and park your vehicle first.');
 storeGarage();let owned=garage9[id],cost=test?0:owned?((owned.col!==col||owned.wheel!==alloy)?75:0):m.price;
 if(wallet<cost)return fail('Earn $'+(cost-wallet).toLocaleString()+' more or take a free test drive.');
 let spot=spawnPoint9(m);if(!spot)return fail('No clear delivery space. Try an open road.');
 if(demo9){cars=cars.filter(q=>q!==demo9);demo9=null}
 if(!test&&personalRide)cars=cars.filter(q=>q!==personalRide);
 wallet-=cost;let q=assignModel(spawnCar(spot.x,spot.z,spot.a,col||m.paint,m.kind),id);q.wheel=alloy||'silver';
 if(test){demo9=q;q.demo=true}
 else{personalRide=q;q.personal=true;vehicleLevel=owned?.level||0;restoreDamage22(q,owned);q.fuel=owned?.fuel??100;gen.paint=q.col;gen.wheel=q.wheel}
 closePanel();p.x=q.x;p.z=q.z;p.a=q.a;p.car=q;q.owner=p;camYaw=q.a;camPos=[p.x-Math.sin(q.a)*8,4,p.z-Math.cos(q.a)*8];
 let buddy=chars[1-active];if(escort&&!buddy.car&&m.kind!=='bike'){buddy.car=q;buddy.x=q.x;buddy.z=q.z}
 if(!test)save(true);notify(m.name+(test?' · Loaner until next delivery':' · Added to garage'));return true
}
function studioRender9(m,col,wheel,node='studio9'){
 let el=$(node);if(!el||typeof document.createElement!=='function'||typeof window.WebGLRenderingContext==='undefined')return;
 if(!studio9){
  let can=document.createElement('canvas'),g=can.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});if(!g)return;
  let prog=g.createProgram();
  for(let [type,src] of [[g.VERTEX_SHADER,'attribute vec3 a,n,c; uniform mat4 vp; varying vec3 N,C,P; void main(){P=a;N=n;C=abs(c);gl_Position=vp*vec4(a,1.);}'],[g.FRAGMENT_SHADER,'precision highp float; varying vec3 N,C,P; uniform vec3 eye; void main(){vec3 v=normalize(eye-P),n=normalize(N),r=reflect(-v,n);float e=pow(1.-abs(dot(n,v)),3.); float band=smoothstep(.18,.24,r.y)*(1.-smoothstep(.35,.38,r.y))+.7*smoothstep(.81,.88,r.y);vec3 sky=mix(vec3(.031,.05,.078),vec3(.47,.61,.73),max(0.,r.y));vec3 c=C*(.51+.56*max(dot(n,normalize(vec3(-.5,1.,.7))),0.)+.12*n.y);c+=sky*(.19+.42*e)+band*vec3(.21,.23,.25)*smoothstep(.09,.32,length(C)); c*=.63+.37*smoothstep(.02,.6,P.y); gl_FragColor=vec4(pow(c,vec3(.89)),1.);}']]){
   let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(prog,sh)
  }
  g.linkProgram(prog);g.useProgram(prog);g.enable(g.DEPTH_TEST);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
  for(let [i,key] of ['a','n','c'].entries()){let idx=g.getAttribLocation(prog,key);g.enableVertexAttribArray(idx);g.vertexAttribPointer(idx,3,g.FLOAT,false,36,i*12)}
  studio9={g,can,prog}
 }
 let {g,can,prog}=studio9,W=el.width=Math.max(240,Math.round(el.clientWidth*1.65)),H=el.height=Math.max(150,Math.round(el.clientHeight*1.65));
 can.width=W;can.height=H;g.viewport(0,0,W,H);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 let a=mesh9(m,col,wheel,0,garage9[m.id]?.level||0,true),ratio=W/H,R=Math.max(m.l*1.18,m.l*2.36/ratio,3.55),eye=[Math.sin(angle9)*R,m.h*.52+R*.275,Math.cos(angle9)*R];
 g.uniform3fv(g.getUniformLocation(prog,'eye'),eye);g.uniformMatrix4fv(g.getUniformLocation(prog,'vp'),false,mMult(perspective(.57,ratio,.1,40),lookAt(eye,[0,m.h*.48,0])));
 g.bufferData(g.ARRAY_BUFFER,a,g.STATIC_DRAW);g.drawArrays(g.TRIANGLES,0,a.length/9);el.getContext('2d').drawImage(can,0,0)
}
function showroom9(out){
 storeGarage();$('modal').classList.add('dealer');
 const tabs=['All','Garage','Motorcycles','Boats',...marques.map(r=>r[0])];
 let list=allRides.filter(m=>filter9==='All'?m.id<150:filter9==='Garage'?garage9[m.id]:filter9==='Motorcycles'?m.kind==='bike':filter9==='Boats'?m.kind==='boat':m.make===filter9);
 let m=list.find(v=>v.id===selection9)||list[0];if(m)selection9=m.id;
 out.innerHTML='<div class="dealerHead"><strong>Harbor Motors</strong><span>$'+wallet.toLocaleString()+'</span></div><div class="dSelectors"><select aria-label="Collection" id="make9">'+tabs.map(t=>'<option '+(t===filter9?'selected':'')+'>'+t+'</option>').join('')+'</select><select aria-label="Model" id="model9">'+list.map(q=>'<option value="'+q.id+'" '+(q.id===selection9?'selected':'')+'>'+q.name+'</option>').join('')+'</select></div><div id="stock9"></div>';
 function select(id){selection9=id;color9=null;showroom9(out)}
 $('make9').onchange=e=>{filter9=e.target.value;select(-1)};$('model9').onchange=e=>select(+e.target.value);
 if(!m){$('stock9').innerHTML='<p>Your garage is empty. Choose All and claim the free Aurel Aven S3.</p>';return}
 let owned=garage9[m.id];if(!color9){color9=owned?.col||m.paint;alloy9=owned?.wheel||'silver'}
 $('stock9').innerHTML='<div id="platform9"><canvas id="studio9"></canvas><button id="prev9" aria-label="Previous model">‹</button><button id="next9" aria-label="Next model">›</button><span>DRAG TO ROTATE</span></div><div class="dealerHead"><strong>'+m.name+'</strong><span>'+m.type+'</span></div><div id="perf9">'+[m.hp+' hp',m.drive,Math.round(m.max*2.237)+' mph',m.mass+' kg'].join(' &nbsp; · &nbsp; ')+'</div><div id="palette9">'+paints.map((c,i)=>'<button aria-label="Paint '+(i+1)+'" data-coat="'+c+'" style="background:'+c+'"></button>').join('')+'<button id="alloy9"></button></div><div class="dSelectors"><button id="demo9">Test drive</button><button id="deliver9"></button></div><div id="sale9" role="status">On foot in free roam · '+(m.kind==='boat'?'Launch at the marina':'Test drives last until your next delivery')+'</div>';
 const refresh=()=>{studioRender9(m,color9,alloy9);$('alloy9').textContent=alloy9==='dark'?'Black rims':'Silver rims';$('deliver9').textContent=owned?(color9!==owned.col||alloy9!==owned.wheel?'Restyle · $75':'Deliver'):(m.price?'Buy · $'+m.price.toLocaleString():'Claim free');out.querySelectorAll('[data-coat]').forEach(b=>b.style.outline=b.dataset.coat===color9?'2px solid white':'none')};
 out.querySelectorAll('[data-coat]').forEach(b=>b.onclick=()=>{color9=b.dataset.coat;refresh()});
 $('alloy9').onclick=()=>{alloy9=alloy9==='dark'?'silver':'dark';refresh()};
 $('prev9').onclick=()=>select(list[(list.indexOf(m)+list.length-1)%list.length].id);$('next9').onclick=()=>select(list[(list.indexOf(m)+1)%list.length].id);
 $('deliver9').onclick=()=>dispatch9(m.id,false,color9,alloy9);$('demo9').onclick=()=>dispatch9(m.id,true,color9,alloy9);
 let can=$('studio9'),start=null;can.onpointerdown=e=>{start=e.clientX;can.setPointerCapture(e.pointerId)};can.onpointermove=e=>{if(start!==null){angle9+=(e.clientX-start)*.013;start=e.clientX;studioRender9(m,color9,alloy9)}};can.onpointerup=can.onpointercancel=()=>start=null;refresh()
}
