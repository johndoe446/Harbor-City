'use strict';
// Tidewater. Survey coordinates in metres. Preserve legacy quest anchors
// but assemble land, waterways and road network from new control points.
const COAST=(()=>{
 const land=[],roads=[],blocks=[],boroughs=[];
 const shore=[[-9400,-90],[-9140,560],[-9430,1280],[-8910,1850],[-8910,2480],[-8230,2380],[-8050,3020],[-6820,3510],[-6130,3250],[-5550,4130],[-4820,3890],[-4170,4490],[-3230,4260],[-2670,3660],[-2060,3970],[-1230,3420],[-1280,2980],[-520,2760],[110,3010],[430,2550],[-310,1960],[390,1730],[720,1190],[460,760],[-760,620],[-480,230],[-480,-230],[-960,-820],[-300,-1250],[750,-760],[840,-1690],[270,-2420],[-820,-2440],[-1420,-3220],[-1980,-3010],[-2240,-3870],[-3320,-3800],[-4060,-4450],[-5260,-4320],[-5790,-3580],[-6480,-4030],[-7170,-3410],[-8070,-3460],[-8430,-2710],[-8150,-2190],[-9020,-1850],[-8800,-950]];
 const loops=[shore,
 [[-6870,1020],[-6390,1600],[-5780,1860],[-5570,1510],[-5870,1290],[-5310,900],[-5600,645],[-6200,560],[-6410,890]],
 [[-4450,-1010],[-4310,-1500],[-3910,-2030],[-3480,-1850],[-3690,-1200],[-4070,-980]],
 [[675,-300],[850,-530],[1170,-260],[1110,110],[1220,450],[1020,790],[720,530],[690,190]],
 [[-125,390],[70,420],[220,520],[140,575],[-180,552]],
 [[-810,-3670],[-400,-3510],[-690,-3170],[-1000,-3360]]];
 const channels=[
 [[-9600,950],[-8020,1400],[-7120,880],[-6180,1140],[-5330,1140],[-4760,740],[-3760,1020],[-2570,680],[-1830,1020],[-1360,560],[900,500]],
 [[-3630,-1570],[-3210,-1790],[-2780,-1540],[-1970,-1930],[-1660,-1380],[-1190,-1390],[-930,-1120],[-260,-1010]],
 [[-6290,-4500],[-6080,-3230],[-6520,-2630],[-6320,-1730],[-6650,-1170],[-6480,-420],[-7000,600],[-7180,1050]]
 ];
 // Scanline subtraction keeps the gameplay collider, map and area consistent.
 const step=12;
 let area=0,last=new Map();
 for(let z=-4800;z<4800;z+=step){
  let spans=[],next=new Map(),y=z+6;
  for(const poly of loops){
   let xs=[];
   for(let i=0;i<poly.length;i++){
    const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length];
    if((b>y)!==(d>y))xs.push(a+(c-a)*(y-b)/(d-b));
   }
   xs.sort((a,b)=>a-b);
   for(let j=0;j<xs.length;j+=2)spans.push([xs[j],xs[j+1]])
  }
  let cut=[];
  for(let route of channels)for(let i=1;i<route.length;i++){
   const [x1,z1]=route[i-1],[x2,z2]=route[i],width=44;
   if(y<Math.min(z1,z2)-width||y>Math.max(z1,z2)+width)continue;
   const along=h=>x1+(x2-x1)*Math.max(0,Math.min(1,(h-z1)/(z2-z1||.01)));
   let a=along(y-width),b=along(y+width);
   cut.push([Math.min(a,b)-width,Math.max(a,b)+width]);
  }
  let edges=spans.flat().sort((a,b)=>a-b);
  spans=[];for(let i=0;i<edges.length;i+=2)spans.push([edges[i],edges[i+1]]);
  if(Math.abs(y)<455)cut.push([-475,650]);
  for(let [a,b] of cut){
   const remain=[];
   for(let [l,r] of spans){
    if(l<a)remain.push([l,Math.min(r,a)]);
    if(r>b)remain.push([Math.max(l,b),r])
   }
   spans=remain
  }
  for(let [lo,hi] of spans){
   let l=Math.round(lo/step)*step,r=Math.round(hi/step)*step;
   if(l>=r)continue;
   const key=l*30000+r;
   let row=last.get(key);
   if(row)row[3]+=step;
   else{row=[l,z,r-l,step];land.push(row)}
   next.set(key,row);area+=(r-l)*step
  }
  last=next
 }
 function road(points,w=14,k='county'){roads.push([points,w,k])}
 // Smooth the long roads while retaining every authored junction.
 function drive(points,w=22,k='express'){
  let path=[];
  for(let i=0;i<points.length-1;i++){
   const a=points[i-1]||points[i],b=points[i],c=points[i+1],d=points[i+2]||c;
   const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/100);
   for(let j=0;j<n;j++){
    let t=j/n;
    path.push(b.map((v,m)=>Math.round((v+(c[m]-v)*t*t*(3-2*t)+.32*t*(1-t)*((c[m]-a[m])*(1-t)-(d[m]-v)*t))*10)/10))
   }
  }
  road([...path,points.at(-1)],w,k)
 }
 const A=[-1700,30],B=[-3600,30],C=[-5500,30],D=[-7700,30],E=[-3600,2300],F=[-5500,-2300],G=[-2130,1200],
 H=[-2970,-2580],I=[-6960,-1760],J=[-8340,2050],K=[-4200,3660],L=[-220,2450],M=[-2500,-1230],N=[-4760,-3679],
 O=[-4650,-2240],P=[-6010,385],Q=[-1020,1320],R=[-930,-1610],S=[-7550,2590],T=[-7800,-2720],U=[-4750,1620];
 drive([[-420,30],[-920,30],A,[-2460,-305],[-2990,-275],B,[-4580,370],C,[-6450,0],D,[-8660,-320]]);
 drive([A,G,E,U,[-5280,2130],[-6400,2290],S,J,[-8550,1140],D,[-8150,-870],I,F,O,H,M,A]);
 drive([B,[-3170,980],E,K,[-3240,3430],[-2330,3190],L,Q,[-920,30],R,[-1880,-2290],H],17,'avenue');
 drive([M,B],15,'avenue');drive([Q,G],16);drive([J,S,[-6420,3160],[-5100,2980],K],14,'scenic');
 drive([C,[-5110,-1130],F,[-5580,-3090],N,[-3750,-3440],H],17,'avenue');
 drive([U,[-5120,940],C,P,[-6560,485],[-7100,1020],J],13,'scenic');
 drive([I,T,[-6920,-3010],[-6040,-2870],F],15);
 drive([[-920,30],[-1120,-900],M],14);drive([Q,[40,1330],[920,360],[920,75],[570,75]],16,'avenue');
 const intercity=roads.slice();
 road([N,[-5280,-3679],[-4230,-3679]],44,'runway');
 // Multiple blocks share junctions. Alternating setbacks leave cross streets
 // open and let crescent roads terminate at the collector on either side.
 function district(pt,name,kind,n,m,w,d){
  const [x,z]=pt,borough={x,z,name,kind,width:w*n,depth:d*m,id:boroughs.length};
  boroughs.push(borough);
  const point=(a,b)=>[x+a*w,z+b*d];
  for(let j=-m;j<=m;j++){
   let path=[];for(let i=-n;i<=n;i++)path.push(point(i,j));
   road(path,j===0?17:10,j===0?'avenue':'street')
  }
  for(let i=-n;i<=n;i++){
   let path=[];for(let j=-m;j<=m;j++)path.push(point(i,j));
   if(i===0||Math.abs(i)===n||i%3!==1)road(path,i===0?15:10,'street');
   else road(path.slice(m-1),10,'street')
  }
  for(let i=-n;i<n;i++)for(let j=-m;j<m;j++){
   let [u,v]=point(i,j);
   blocks.push({x:u,z:v,w,d,i,j,borough})
  }
  if(kind!=='quay')for(let s of [-1,1]){
   const path=[point(s*n,-1)];
   for(let j=-4;j<=4;j++){
    const a=j*Math.PI/8;
    path.push([Math.round(x+s*(n*w+118*Math.cos(a))),Math.round(z+d*1.6*Math.sin(a))])
   }
   path.push(point(s*n,2));road(path,10,'street')
  }
 }
 district(A,'Oakridge','garden',5,4,96,86);
 district(B,'Red Bluff','metro',6,5,98,90);
 district(C,'Silverlake','lake',5,4,90,78);
 district(D,'Westhaven','garden',5,4,102,84);
 district(E,'Pine Ridge','garden',5,4,108,84);
 district(F,'Sunset Valley','garden',4,4,108,94);
 district(G,'Saltworks','metro',3,3,100,94);
 district(H,'Longbank','quay',4,3,98,92);
 district(I,'Pelican Park','garden',4,4,102,94);
 district(J,'Lark Cove','lake',3,3,92,88);
 district(L,'North Strand','lake',3,3,94,86);
 district(M,'Citra','metro',4,3,96,80);
 district(Q,'Newhaven','metro',3,3,92,82);
 district(R,'Flamingo Bay','lake',3,3,98,86);
 district([920,75],'Coral Keys','quay',2,3,86,84);
 district(S,'High Pines','garden',3,3,104,96);
 district(T,'Moss Landing','garden',3,3,102,90);
 district(U,'Mill Quarter','quay',4,3,98,86);
 // Scenic points are active navigation anchors, including the airfield.
 return {land,area,roads,intercity,blocks,boroughs,anchors:[A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U]};
})();
