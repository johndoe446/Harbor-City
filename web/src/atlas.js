'use strict';
const atlasTints={all:'#edeff4',mission:'#ffc856',side:'#b69aff',fuel:'#70edbd',service:'#81c6fa',collect:'#f59baa',player:'#f2fbff',waypoint:'#c189ff'};
const atlasLabels=[[-6100,1200,'SILVER LAKE',1],[-135,678,'HARBOR CITY'],[-4970,-3350,'COUNTY AIRFIELD'],[-4240,3660,'CROWN HILLS'],[-4230,-1540,'MIRROR INLET',1],[250,-2880,'GULF OF AZURE',1],...COAST.boroughs.map(q=>[q.x,q.z+q.depth+82,q.name.toUpperCase()])];
const atlasPOI=[[-2730,-3890,'Meridian Port','garage'],[408,-1050,'Breakwater Beach','view'],[-4760,-3679,'County Airfield','air'],[-6010,385,'Lakefront Drive','view'],[-4200,3660,'Crown Hills Lookout','view'],[-220,2450,'North Shore Overlook','view'],[-6960,-1760,'Dusk Flats','view'],[-8340,2050,'Westhaven Point','view'],[-2970,-2580,'South Keys Plaza','view'],[-2130,1200,'Riverbend','view'],[-4650,-2240,'Mirror Inlet','view'],[-2500,-1230,'East Junction','view']].map(([x,z,name,glyph])=>({x,z,name,glyph,category:'service',description:'Landmark'}));
const icons={
 all:'M2 4L7 2L15 5L22 2V20L15 22L7 19L2 21ZM7 2V19M15 5V22',
 mission:'M12 2L15 8.5L22 9.5L17 14.7L18 22L12 18.5L6 22L7 14.7L2 9.5L9 8.5Z',
 side:'M3 20V4Q8 0 13 4T21 4V15Q17 18 12 15T3 15',
 fuel:'M4 21V4Q4 2 6 2H13Q15 2 15 4V21M2 21H17M4 10H15M15 12H17V17Q17 20 19 20T21 17V8L18 5M21 9H19V7',
 home:'M2 11L12 3L22 11M5 9V21H10V14H14V21H19V9',
 garage:'M4 21L3 18L12 9Q10 2 17 2L15 6L18 9L22 7Q21 14 15 13L7 21Z',
 service:'M3 10L5 4H19L21 10M3 10Q5 15 9 10Q12 15 15 10Q19 15 21 10M5 13V21H19V13M10 21V16H14V21',
 food:'M4 3V10Q4 13 8 13T12 10V3M8 3V21M19 21V3Q15 6 16 14H19',
 business:'M18 6Q12 1 7 6Q4 11 12 12T17 19Q12 23 6 18M12 1V23',
 wardrobe:'M8 3Q12 9 16 3L22 6L20 12L17 10V21H7V10L4 12L2 6Z',
 collect:'M3 4H21V20H3ZM4 17L9 11L13 15L16 12L21 17M16 8H17',
 air:'M12 2L14 4L14 10L22 15V17L14 14L13 19L16 21L12 20L8 21L11 19L10 14L2 17V15L10 10L10 4Z',
 view:'M2 19L9 6L14 14L17 9L23 19ZM8 10L10 11L11 9',
 waypoint:'M12 22Q4 15 4 10A8 8 0 1 1 20 10Q20 15 12 22ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10Z',
 aim:'M12 2V7M12 17V22M2 12H7M17 12H22M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12Z',
 fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',route:'M3 21V16Q3 12 8 12H16Q21 12 21 7V3M18 5L21 2L23 5'
};
const paths={};
function paintSymbol(ctx,id,x,y,size,color){
 if(typeof Path2D==='undefined')return;
 ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/24,size/24);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=2.45;ctx.strokeStyle=color;ctx.stroke(paths[id]??=new Path2D(icons[id]||icons.service));ctx.restore()
}
function symbolTag(key){return '<canvas class="atlasIcon" data-icon="'+key+'" width="44" height="44" aria-hidden="true"></canvas>'}
function atlasPosition(){return interior?.outside.find(v=>v.person===p)||p}
function placesOnMap(filter='all',x=atlasPosition().x,z=atlasPosition().z,range=950){
 if(online19)return [{...crewGoal19(),name:online19.cargo?'Daybreak Market':'Coast Provisions',category:'mission',symbol:'M'},...people.filter(q=>q.remote19).map(q=>({x:q.x,z:q.z,name:q.name,category:'service',symbol:'C'})),{x:online19.van.x,z:online19.van.z,name:'Crew sedan',category:'service',symbol:'C'}].filter(q=>filter==='all'||q.category===filter);
 let list=mapPoints(filter);
 if(filter==='collect'||filter==='all')for(const t of trail19)if(!town19.stamps?.[t.lot])list.push(t);if(filter==='all'||filter==='service'){
  list.push(...atlasPOI);
  if(range>0)for(const q of range<450&&tide17.shopGrid?around20(tide17.shopGrid,x,z,range):tide17.shops){
   if(Math.abs(q.x-x)<range&&Math.abs(q.z-z)<range)list.push(q)
  }
 }
 if((filter==='all'||filter==='side')&&sideJob){list=list.filter(q=>q.activity!==sideJob.activity.id);list.unshift({...sideTarget(),name:sideJob.activity.name,category:'side',description:sideTarget().text})}
 return list;
}
let atlasHits=[],atlasRoute=null,atlasSelected=null,mapResize=null;
function atlasPath(pos,t){
 if(!t)return [];
 const key=[Math.round(pos.x/6),Math.round(pos.z/6),t.x,t.z].join('/');
 if(atlasRoute?.key!==key){const path=gpsPath(pos,t);atlasRoute={key,path,len:path.slice(1).reduce((v,q,i)=>v+dist(q,path[i]),0)}}
 return atlasRoute.path
}
const routeLength=n=>n>=1000?(n/1000).toFixed(1)+' km':Math.round(n)+' m';
// Keep a small working set on the HUD. Reuse references until the player
// leaves the current 120 metre cell, independent of camera rotation.
function radarTiles17(x,z){
 const i=Math.floor(x/120),j=Math.floor(z/120);
 let t=radarTiles17.last;
 if(t&&t.i===i&&t.j===j)return t;
 const land=new Set(),walls=new Set();
 for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++){
  const c=coastIndex.get(u*1000+v);if(c)for(let r of c.ground)land.add(r)
 }
 for(let u=i*6-8;u<=i*6+13;u++)for(let v=j*6-8;v<=j*6+13;v++){
  const a=obstacleGrid.get(u*2048+v);if(a)for(let r of a)walls.add(r)
 }
 const blocks=COAST.blocks.filter(b=>Math.abs(b.x-i*120)<400&&Math.abs(b.z-j*120)<400);
 return radarTiles17.last={i,j,land,walls,blocks}
}
function drawMap(ctx,W,H,full=false){
 const pos=atlasPosition(),scale=full?Math.min(W/11300,H/9900)*mapZoom:p.car?.94:1.65,cx=full?mapCenter.x:pos.x,cz=full?mapCenter.z:pos.z;
 const px=x=>W*.5+(x-cx)*scale,py=z=>H*.5+(cz-z)*scale,inside=(x,z,r)=>Math.abs(x-cx)*scale<W*.5+r&&Math.abs(z-cz)*scale<H*.5+r;
 const rect=(x,z,w,d,col)=>{ctx.fillStyle=col;ctx.fillRect(px(x),py(z+d),w*scale,d*scale)};
 const line=(pts,color,width)=>{ctx.beginPath();for(let i=0;i<pts.length;i++){let q=pts[i];if(i===0)ctx.moveTo(px(q.x),py(q.z));else ctx.lineTo(px(q.x),py(q.z))}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
 ctx.save();ctx.clearRect(0,0,W,H);ctx.fillStyle='#0c1218';ctx.fillRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round';
 if(interior&&!full){let q=interior.room;ctx.fillStyle='#30373a';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 20px system-ui';ctx.fillText(roomHint(),128,133);ctx.restore();return}
 // Draw from the same scanlines used for physics. Limit work on the radar.
 ctx.fillStyle='#0b2332';ctx.fillRect(0,0,W,H);
 function terrain(r,color){
  const [x,z,w,h]=r;
  if(px(x+w)<0||px(x)>W||py(z)<0||py(z+h)>H)return;
  ctx.fillStyle=color;
  ctx.fillRect(Math.floor(px(x)),Math.floor(py(z+h)),Math.ceil(px(x+w))-Math.floor(px(x)),Math.ceil(py(z))-Math.floor(py(z+h)))
 }
 const local=full?null:radarTiles17(cx,cz);
 const sheet=full&&scale<.16&&relief20();
 if(sheet)ctx.drawImage(sheet,px(-9840),py(4920),11520*scale,9840*scale);
 else for(let r of local?.land||COAST.land)terrain(r,'#324c46');
 if(full){
  for(const r of COAST.beach)terrain(r,'#bea979');
  for(const r of COAST.fields)terrain(r,r[4]+'bc');
  for(const r of COAST.pads)terrain(r,r[4])
 }
 for(let r of landRects)if(r[0]<900)terrain(r,'#40484b');
 ctx.save();ctx.translate(px(0),py(0));ctx.scale(scale,-scale);
 if(!sheet)drawLand18(ctx,cx,cz,Math.max(W,H)*.5/scale,scale,full);ctx.restore();
 for(const q of local?.blocks||COAST.blocks){
  if(inside(q.x,q.z,scale*150)&&coastLand(q.x+q.w/2,q.z+q.d/2))rect(q.x+5,q.z+5,q.w-10,q.d-10,q.borough.kind==='garden'?'#536863':'#606c73')
 }
 if(scale>.24)for(let o of local?.walls||obstacles){
  if(inside(o.x,o.z,40*scale))rect(o.x-o.w/2,o.z-o.d/2,o.w,o.d,o.shop?'#ab7556':o.style==='office'?'#627285':'#566161')
 }
 if(full&&scale<.28){
  ctx.lineWidth=.6;ctx.strokeStyle='#bacfe210';ctx.beginPath();
  for(let i=-14000;i<6000;i+=1000){ctx.moveTo(px(i),0);ctx.lineTo(px(i),H);ctx.moveTo(0,py(i));ctx.lineTo(W,py(i))}ctx.stroke()
 }
 if(!drawMap.bins){
  drawMap.bins=Array.from({length:6},()=>[]);
  for(const r of roadPaths){
   let xs=r.points.map(v=>v[0]),zs=r.points.map(v=>v[1]);let bin=r.kind==='runway'?5:r.kind==='express'?4:r.kind==='avenue'||r.kind==='highway'||r.kind==='bridge'?3:r.kind==='county'||r.kind==='scenic'?2:r.width>12?1:0;
   drawMap.bins[bin].push({r,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
  }
 }
 for(let k=0;k<6;k++){
  let any=false;ctx.beginPath();
  for(const v of drawMap.bins[k]){if(px(v.x1)<-30||px(v.x0)>W+30||py(v.z0)<-30||py(v.z1)>H+30)continue;
   let pts=v.r.points;ctx.moveTo(px(pts[0][0]),py(pts[0][1]));for(let i=1;i<pts.length;i++)ctx.lineTo(px(pts[i][0]),py(pts[i][1]));any=true
  }
  if(!any)continue;
  if(full&&mapZoom<2&&k<2){
   ctx.strokeStyle=k?'#9cb4ad':'#8fa09e';ctx.lineWidth=k?.85:.5;ctx.stroke();continue
  }
  const w=Math.max([.83,1.15,1.3,1.6,2.35,4][k]*(W<520&&full?.82:1),[7,10,11,13,21,46][k]*scale);
  ctx.lineWidth=w+(k>=3?1.15:.45);ctx.strokeStyle='#16191d';ctx.stroke();ctx.lineWidth=w;ctx.strokeStyle=['#859898','#a0aeaf','#b1c1c4','#d9ddd5','#f7c47b','#9ba2a0'][k];ctx.stroke();
  if(k===4&&w>2.5){ctx.lineWidth=Math.max(.8,w*.23);ctx.strokeStyle='#51555b';ctx.stroke()}
  if(k===5){ctx.setLineDash([6,5]);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([])}
 }
 let t=online19?goal():gpsWaypoint||shiftGoal19()||sideTarget()||target(),route=atlasPath(pos,t);if(route.length){
  line(route,'#220f38',full?5:11);line(route,'#b66bff',full?2.7:7)
 }
 if(lastKnown&&policeMode==='SEARCH'){ctx.strokeStyle='#fb6f71';ctx.lineWidth=2;ctx.setLineDash([4,6]);ctx.beginPath();ctx.arc(px(lastKnown.x),py(lastKnown.z),65*scale,0,TAU);ctx.stroke();ctx.setLineDash([])}
 const occupied=[],hit=[];ctx.textAlign='center';ctx.textBaseline='middle';
 const marker=(q,x,y,size,color,icon)=>{
  ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fillStyle='#0d1117';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.stroke();
  paintSymbol(ctx,icon,x,y,size*1.27,color);occupied.push([x,y,size+2]);if(full)hit.push({x,y,q})
 };
 let playerX=px(pos.x),playerY=py(pos.z);occupied.push([playerX,playerY,full?8:12]);
 let list=placesOnMap(full?mapFilter:'all',cx,cz,full?(mapZoom>=4||mapFilter==='service'?Math.max(W,H)/scale*.55:0):140);let weight=q=>q.category==='mission'?0:q.category==='fuel'?1:q.category==='side'?2:q.glyph?3:q.category==='collect'?5:4;
 list.sort((a,b)=>weight(a)-weight(b));
 if(gpsWaypoint&&atlasSelected&&(gpsWaypoint.x!==atlasSelected.x||gpsWaypoint.z!==atlasSelected.z))atlasSelected=null;
 if(gpsWaypoint)list.unshift({...gpsWaypoint,...(atlasSelected||{}),name:atlasSelected?.name||'Waypoint',category:'waypoint',description:'GPS destination'});
 for(const q of list){
  let x=px(q.x),y=py(q.z),r=q.brand?(full?9:7):full?(mapZoom<2.5?(W<520?6.6:8):10):12;
  if(x<-r||x>W+r||y<-r||y>H+r||!full&&q.category==='collect'&&dist(q,pos)>35)continue;
  if(full&&mapZoom<2.5&&mapFilter==='all'&&(q.category==='collect'||q.category==='service'&&q.glyph!=='air'||q.category==='fuel'&&W<520))continue;
  if(occupied.some(([a,b,k])=>(x-a)**2+(y-b)**2<(r+k+2)**2)){
   if(q.brand&&q.category!=='waypoint'||q.category!=='waypoint'&&q.category!=='mission'&&(!full||mapFilter==='all'))continue;
   let y0=y;
   const dy=[-1,1,-2,2].map(i=>i*(r*2+6)).find(d=>y+d>=r&&y+d<=H-r&&!occupied.some(([a,b,k])=>(x-a)**2+(y+d-b)**2<(r+k+2)**2));
   if(dy==null)continue;
   y+=dy;
   ctx.strokeStyle='#f2f6ff9a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x,y);ctx.stroke()
  }
  marker(q,x,y,r,q.brand?(open17(q)?q.tint:'#8f9599'):atlasTints[q.category],q.glyph||({gas:'fuel',garage:'garage',food:'food',wardrobe:'wardrobe',business:'business',home:'home'})[q.kind]||q.category)
 }
 if(full){
  atlasHits=hit;let labels=[[-775,745,'HARBOR CITY'],[-2950,-4320,'MERIDIAN PORT'],[-4450,3790,'CROWN RANGE'],...atlasLabels.filter(a=>!['HARBOR CITY','CROWN HILLS'].includes(a[2]))],names=[];
  if(mapZoom<1.7)labels=labels.filter(a=>['HARBOR CITY','CROWN RANGE','MERIDIAN PORT','SILVER LAKE','WESTHAVEN','RED BLUFF','PINE RIDGE','NORTH STRAND','SUNSET VALLEY','GULF OF AZURE','COUNTY AIRFIELD','MIRROR INLET','LARK COVE','PELICAN PARK'].includes(a[2]));
  if(scale>.24)labels.push(...districtPins.filter(d=>d.x>=-475).map(d=>[d.x,d.z,d.name]));
  for(const [x,z,name,wet] of labels){
   let u=px(x),v=py(z),fs=(W<520?9:11)+(name==="HARBOR CITY"?2:0),width=name.length*fs*.72;
   if(u<width/2+3||u>W-width/2-3||v<12||v>H-12||scale>.24&&name==='HARBOR CITY')continue;
   let ok=false;for(let dy of [0,-13,14,-25,26])if(!names.some(([a,b,w])=>Math.abs(a-u)<(width+w)/2+8&&Math.abs(b-v-dy)<fs+5)&&!occupied.some(([a,b,r])=>Math.abs(a-u)<width/2+r&&Math.abs(b-v-dy)<r+7)){v+=dy;ok=true;break}
   if(!ok||v<8||v>H-8)continue;
   ctx.font=(wet?'italic 600 ':'800 ')+fs+'px system-ui';ctx.lineWidth=3.8;ctx.strokeStyle='#11141ceb';ctx.strokeText(name,u,v);ctx.fillStyle=wet?'#84a5b5':'#ebece9';ctx.fillText(name,u,v);names.push([u,v,width])
  }
 }
 if(!full&&t&&(Math.hypot(px(t.x)-W/2,py(t.z)-H/2)>W*.43)){let a=Math.atan2(py(t.z)-H*.5,px(t.x)-W*.5);marker(t,W/2+Math.cos(a)*W*.41,H/2+Math.sin(a)*W*.41,12,gpsWaypoint?'#c480ff':'#ffc856',gpsWaypoint?'waypoint':'mission')}
 for(let q of cops)if(dist(q,pos)<115){ctx.fillStyle=q.state==='PATROL'?'#649ee7':'#ff5155';ctx.beginPath();ctx.arc(px(q.x),py(q.z),full?3:4,0,TAU);ctx.fill()}
 const buddy=chars[1-active];if(!online19&&!interior&&dist(pos,buddy)*scale>12){ctx.fillStyle='#48e0d5';ctx.beginPath();ctx.arc(px(buddy.x),py(buddy.z),5,0,TAU);ctx.fill();ctx.strokeStyle='#08141d';ctx.lineWidth=2;ctx.stroke()}
 ctx.translate(playerX,playerY);if(full)ctx.scale(.62,.62);ctx.rotate(p.a);ctx.fillStyle='#fff';ctx.strokeStyle='#101317';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(9,10);ctx.lineTo(0,6);ctx.lineTo(-9,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
function atlasSize(){
 let c=$('bigmap'),r=c.getBoundingClientRect(),W=r.width||850,H=r.height||710;
 return {W,H,x:r.left,y:r.top,s:Math.min(W/11300,H/9900)*mapZoom}
}
function refreshMap(){
 if(modalMode!=='map')return;let c=$('bigmap');if(!c)return;
 const {W,H,s}=atlasSize(),dpr=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);let ctx=c.getContext('2d');ctx.scale(dpr,dpr);drawMap(ctx,W,H,true);
 let l=[2000,1000,500,200,100,50,20,10].find(q=>q*s<123)||10;
 $('atlasScale').textContent=routeLength(l);$('atlasScale').style.width=(l*s)+'px'
}
function atlasZoom(focus,x,y){
 let {W,H,s}=atlasSize();x=x??W/2;y=y??H/2;let z=clamp(mapZoom*focus,1,42);
 mapCenter.x+=(x-W/2)*(1-mapZoom/z)/s;mapCenter.z-=(y-H/2)*(1-mapZoom/z)/s;mapZoom=z;clampAtlas();refreshMap()
}
function clampAtlas(){mapCenter.x=clamp(mapCenter.x,-9440,910);mapCenter.z=clamp(mapCenter.z,-4550,4530)}
function focusAtlas(t,zoom){mapCenter={x:t.x,z:t.z};mapZoom=zoom;refreshMap()}
function setAtlasPin(q,focus=false){
 if(!q)return;
 atlasSelected=q;gpsWaypoint={x:q.x,z:q.z};routeCache=null;atlasRoute=null;
 atlasPath(atlasPosition(),q);$('atlasTarget').textContent=q.name||'Waypoint';$('atlasInfo').textContent=routeLength(atlasRoute.len)+' by road'+(q.brand?' · '+(q.closes===24?'':open17(q)?'Open · ':'Closed · ')+q.times:'')+(q.activity?' · '+q.description:'');
 $('clearWaypoint').disabled=false;$('mapStart').style.display=q.activity?'block':'none';
 if(focus)focusAtlas(q,Math.max(mapZoom,q.brand?20:6));else refreshMap()
}
function atlasList(){
 let list=placesOnMap(mapFilter);let pos=atlasPosition();
 list.sort((a,b)=>dist(a,pos)-dist(b,pos));
 let businesses=0;list=list.filter(v=>!v.brand||businesses++<20);
 $('atlasList').innerHTML=list.map((q,i)=>'<button data-dest="'+i+'"><span>'+q.name+'</span><small>'+(q.brand?(open17(q)?'Open · ':'Closed · '):'')+routeLength(dist(q,pos))+'</small></button>').join('');
 $('atlasList').querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>{setAtlasPin(list[+b.dataset.dest],true);$('atlasRail').classList.remove('expanded')});
}
function openAtlas(out){
 $('modal').classList.add('atlas');mapZoom=1;mapCenter={x:-4070,z:-100};mapFilter='all';keys={};stick={x:0,y:0};
 const ctl=(id,key,name)=>'<button id="'+id+'" title="'+name+'" aria-label="'+name+'">'+symbolTag(key)+'</button>';
 out.innerHTML='<div id="atlasStage"><canvas id="bigmap" aria-label="Tidewater County interactive road map"></canvas><div id="atlasCompass">N<i></i></div><div id="atlasScale"></div><div id="atlasTools">'+ctl('mapPlus','plus','Zoom in')+ctl('mapMinus','minus','Zoom out')+ctl('mapCenter','aim','Center on player')+ctl('mapReset','fit','Show county')+'</div></div><section id="atlasRail"><div id="atlasHead"><h2>Tidewater County</h2><div>'+district()+'</div></div><nav id="atlasFilters">'+mapCategories.map(([id,label])=>'<button aria-label="'+label+'" data-filter="'+id+'" aria-pressed="'+(id==='all')+'" style="--ink:'+atlasTints[id]+'">'+symbolTag(id)+'<span>'+label+'</span></button>').join('')+'</nav><button id="atlasToggle">Destinations</button><div id="atlasList"></div><div id="atlasDestination"><strong id="atlasTarget"></strong><span id="atlasInfo"></span><div id="atlasActions"><button id="mapStart">Start job</button><button id="clearWaypoint">Clear GPS</button><button id="atlasGo">Resume</button></div></div></section>';
 const idle=()=>{let t=online19?crewGoal19():sideTarget()||target();$('atlasTarget').textContent=online19?'Double Drop':t?(sideJob?sideJob.activity.name:job().title):'Free roam';$('atlasInfo').textContent='Zoom in for shops or tap a road for GPS';$('clearWaypoint').disabled=true;$('mapStart').style.display='none'};
 if(gpsWaypoint&&atlasSelected&&(gpsWaypoint.x!==atlasSelected.x||gpsWaypoint.z!==atlasSelected.z))atlasSelected=null;
 if(gpsWaypoint)setAtlasPin({...gpsWaypoint,...(atlasSelected||{}),name:atlasSelected?.name||'Waypoint',activity:atlasSelected?.activity,description:atlasSelected?.description});else idle();
 out.querySelectorAll('[data-icon]').forEach(c=>{let k=c.dataset.icon;paintSymbol(c.getContext('2d'),k,22,22,39,atlasTints[k]||'#e8eef3')});
 out.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{mapFilter=b.dataset.filter;out.querySelectorAll('[data-filter]').forEach(c=>c.setAttribute('aria-pressed',c===b?'true':'false'));atlasList();refreshMap()});
 $('atlasToggle').onclick=()=>$('atlasRail').classList.toggle('expanded');
 $('mapStart').onclick=()=>{let id=atlasSelected?.activity;if(id){closePanel();startSide(id)}};
 $('clearWaypoint').onclick=()=>{atlasSelected=null;gpsWaypoint=null;routeCache=null;atlasRoute=null;idle();refreshMap()};
 $('atlasGo').onclick=closePanel;$('mapCenter').onclick=()=>focusAtlas(atlasPosition(),11);$('mapReset').onclick=()=>focusAtlas({x:-4070,z:-100},1);
 $('mapPlus').onclick=()=>atlasZoom(1.65);$('mapMinus').onclick=()=>atlasZoom(1/1.65);
 let c=$('bigmap'),pointers=new Map(),moved=false,origin=null;
 const centroid=()=>{const a=[...pointers.values()],f=a[0],b=a[1]||f;return {x:(f.x+b.x)/2,y:(f.y+b.y)/2,d:Math.hypot(f.x-b.x,f.y-b.y)}};
 c.addEventListener('wheel',e=>{e.preventDefault();const r=atlasSize();atlasZoom(Math.exp(-e.deltaY*.002),e.clientX-r.x,e.clientY-r.y)},{passive:false});
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pointers.size>1;origin=centroid()});
 c.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;let a=centroid();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});let b=centroid(),r=atlasSize();if(!moved&&Math.hypot(origin.x-b.x,origin.y-b.y)<5)return;moved=true;mapCenter.x-=(b.x-a.x)/r.s;mapCenter.z+=(b.y-a.y)/r.s;clampAtlas();if(a.d&&b.d)atlasZoom(b.d/a.d,b.x-r.x,b.y-r.y);else refreshMap()});
 c.addEventListener('pointercancel',()=>{pointers.clear();moved=true});
 c.addEventListener('pointerup',e=>{
  if(!pointers.delete(e.pointerId)||moved||pointers.size)return;
  const r=atlasSize(),x=e.clientX-r.x,y=e.clientY-r.y;
  let hit=atlasHits.map(a=>({...a,d:Math.hypot(x-a.x,y-a.y)})).sort((a,b)=>a.d-b.d)[0];
  if(hit?.d<20){setAtlasPin(hit.q);return}
  let p0={x:mapCenter.x+(x-r.W/2)/r.s,z:mapCenter.z-(y-r.H/2)/r.s},point=nearestJunction(p0);
  setAtlasPin({x:point.x,z:point.z,name:'Custom waypoint'})
 });
 if(typeof ResizeObserver!=='undefined'){mapResize?.disconnect();mapResize=new ResizeObserver(refreshMap);mapResize.observe($('atlasStage'))}
 atlasList();refreshMap()
}
// Cache a 12 m relief survey for county-scale map panning.
function relief20(){
 if(relief20.layer)return relief20.layer;
 const c=document.createElement('canvas'),g=c.getContext('2d'),w=c.width=960,h=c.height=820;
 const img=g.createImageData(w,h);if(!img?.data)return;
 const height=new Float32Array(w*h),pixels=img.data;
 for(let [x,z,a,b] of COAST.land){
  for(let j=Math.round(410-(z+b)/12);j<Math.round(410-z/12);j++)
   height.fill(1,j*w+Math.round(820+x/12),j*w+Math.round(820+(x+a)/12))
 }
 for(const q of landscape18)if(q.kind==='hill'){
  let x=820+q.x/12,y=410-q.z/12,r=q.r/12;
  for(let i=Math.floor(x-r);i<=x+r;i++)for(let j=Math.floor(y-r);j<=y+r;j++)
   if(height[j*w+i])height[j*w+i]+=Math.max(0,r-Math.hypot(i-x,j-y))*(r>5?1.7:.7)
 }
 const steps=[2,6,13,24];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,t=height[i],k=i*4;
  if(!t){
   let rim=0;
   for(let j of steps)if(height[i+j]||height[i-j]||height[i+j*w]||height[i-j*w]){rim=26-j;break}
   pixels[k]=11+rim*.45;pixels[k+1]=35+rim*1.42;pixels[k+2]=50+rim*1.3
  }else{
   const shade=10*((height[i+1]||0)-(height[i-1]||0))+7*((height[i+w]||0)-(height[i-w]||0));
   const v=Math.sin(y*.073+Math.sin(x*.034)*4)+Math.sin(x*.043-y*.024)+Math.cos(y*.19+x*.12)*.55;
   let high=Math.max(0,Math.min(1,(240-y)/115)),dry=Math.max(0,Math.min(1,(y-470)/160));
   let a=shade+v*5+Math.min(60,t*4);
   pixels[k]=52+a+dry*35-high*15;pixels[k+1]=85+a+dry*12-high*10;pixels[k+2]=74+a-dry*14-high*6
  }
  pixels[k+3]=255
 }
 g.putImageData(img,0,0);return relief20.layer=c
}
