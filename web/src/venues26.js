'use strict';
const venues26=[
 {id:79,name:'Low Tide Barber',tint:'#62dfcd'},
 {id:106,name:'Pearl Nail Studio',tint:'#ff94b0'},
 {id:112,name:'Spin Cycle Laundry',tint:'#88cbfb'},
 {id:140,name:'Blue Fin Car Wash',tint:'#fdb865'}
];
function activateVenues26(){
 for(const v of venues26){
  const lot=tide17.parcels[v.id];
  Object.assign(lot.shop,{brand:v.name,tint:v.tint,opens:0,closes:24,times:'Open 24 hours'});
  lot.venue26=v;rooms18.delete(lot);cases26.delete(lot);signs19.delete(lot)
 }
}
function pins26(){
 return venues26.map(v=>({...coords18(tide17.parcels[v.id],0,-2),name:v.name,category:'service',symbol:'C',id:v.id}))
}
function furniture26(q,k,a,b,prop,furnish){
 const x=k*a*.58,z=b*.33,paint=q.venue26.tint,light=lampColor10(paint),steel='#acbfc7',dark='#233343',white='#ede6da';
 prop(x,z,4.2,4.4,.16,.012,'#535c69');
 prop(x,z,3.5,.28,2.95,.05,light);
 if(q.id===79){
  furnish(x,z+1.1,2.3,.38,2.38,dark);
  prop(x,z+.89,1.92,.06,.89,1.46,'#94b3be');
  for(const i of [-1,1])prop(x+i,z+.84,.052,.045,.82,1.59,light);
  furnish(x,z-.3,.68,.67,.48,steel);
  prop(x,z-.3,.94,.84,.62,.18,dark);
  prop(x,z-.65,.91,.15,.75,.81,'#803e33');
  for(const i of [-1,1])prop(x+i*.44,z-.29,.1,.77,.96,.12,steel)
 }else if(q.id===106){
  furnish(x,z,2.8,.98,.74,white);
  for(let i=-4;i<=4;i++){
   prop(x+i*.235,z+.25,.14,.15,.91,.16,['#bd3858','#e2a5ba','#632b56','#ebae64'][i+4&3]);
   prop(x+i*.235,z+.25,.09,.09,1.07,.1,dark)
  }
  for(const i of [-1,1]){
   furnish(x,z+i*1.14,.68,.65,.48,paint);
   prop(x,z+i*1.42,.7,.12,.63,.49,paint)
  }
 }else if(q.id===112){
  for(let i=-1;i<=1;i++){
   const u=x+i*1.24;
   furnish(u,z,1.2,1.1,2.42,white);
   for(const h of [.75,1.93]){
    const pt=coords18(q,u,z-.57);
    orb(pt.x,h,pt.z,q.axis?.06:.45,.45,q.axis?.45:.06,dark,10);
    prop(u,z-.57,.75,.05,h+.46,.09,light)
   }
  }
 }else{
  for(const i of [-1,1]){
   furnish(x+i*1.64,z,.34,2.1,2.56,steel);
   for(let j=0;j<13;j++)prop(x+i*1.17,z,.61,1.04,.28+j*.153,.139,j%3?paint:'#23849e')
  }
  prop(x,z,3.65,2.08,2.63,.22,dark);
  prop(x,z-1.05,3.62,.04,2.7,.06,light)
 }
}
function counterPanel26(out,lot){
 const n=online19;
 let html='<h2>'+lot.venue26.name+'</h2><p>$'+wallet+' · '+n.runs+' orders · Heat '+n.heat+'/3</p>';
 const ids=[];
 function option(id,label,detail){ids.push(id);html+=panelButton('v26'+id,label,detail)}
 if(lot.id===79||lot.id===106){
  const hair=lot.id===79,current=hair?n.cut:n.nails;
  const choices=hair?['Classic','High curls','Low ponytail','Side locks']:['Natural','Coral','Lagoon','Plum'];
  html+='<p>Current style · '+choices[current]+'</p>';
  choices.forEach((name,i)=>{if(i!==current)option((hair?'cut':'polish')+i,name+' · $'+(hair?25:12))});
  if(hair)option('salon','Change color · $15',['Espresso','Copper','Honey','Silver'][(n.style+1)&3])
 }else{
  const wash=lot.id===140,owned=n.shop===(wash?1:2);
  if(wash)option('detail',owned?'Wash crew car · Included':'Wash crew car · $10','Park the empty vehicle within 20 m · Dirt '+Math.round((n.van.grime26||0)*100)+'%');
  else option('outfit','Change outfit · $15');
  if(!n.shop)option(wash?'wash':'laundry','Purchase · $200','One business per driver');
  else if(owned&&!n.cargo)option('dispatch','Towel exchange · +$105','Deliver to '+(wash?'Spin Cycle':'Blue Fin')+' · Reduces heat by one');
  else if(!owned&&n.cargo===4)option('settle','Hand over towels · +$105');
  else html+='<p>'+(n.cargo?'Finish your current delivery first.':'Start the towel exchange at your own business.')+'</p>'
 }
 option('buy','Supply pack · $12');
 out.innerHTML=html+panelButton('v26back','Back');
 for(const id of ids)$('v26'+id).onclick=()=>{intent19(id);closePanel()};
 $('v26back').onclick=closePanel
}
function destination26(){
 const n=online19;
 return tide17.parcels[n.cargo===4?(n.shop===1?112:140):n.cargo?109:108]
}
