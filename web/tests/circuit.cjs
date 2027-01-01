const {run,context}=require('../server/headless.cjs')();
context.navigator={getGamepads:()=>[context.pad]};
context.pad={connected:true,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,-1,.4,0]};
run(`{
 $('walk18').onclick();let start=p.z;
 pad19(.03);update(.03);assert(p.z>start&&camYaw<0);
 navigator.getGamepads()[0].buttons[2].pressed=true;pad19(.03);assert(doorway18().open18);
 navigator.getGamepads()[0].connected=false;pad19(.03);assert(!padState19);
 view19();assert(overhead16());render();
 const ext=town19,spots=new Set(),icons=new Set();
 assert.equal(trail19.length,18);
 let booths=0;
 for(const shop of tide17.shops){
  const q=tide17.parcels[shop.lot];
  if(q.footTraffic)booths++;
  for(let i=0;i<3;i++){
   const loc=station19(q,i);
   assert(!worldSolid(p,loc.x,loc.z),'Packing station blocked '+q.id+' '+i);
   assert(counter18(q,loc))
  }
  assert(signage19(q).every(Number.isFinite));assert(signs19.size<=24)
 }
 console.log('PASS simulated standard gamepad axes and door button, all',tide17.shops.length*3,'packing positions and signs,',booths,'eligible storefronts');
 let pre=wallet;
 for(const t of trail19){
  const q=tide17.parcels[t.lot];spots.add(t.lot);icons.add(t.icon);
  Object.assign(p,station19(q,1));day=(q.shop.opens+.2)%24;
  render();assert(indoor18()===q);
  interact();closePanel();let paid=wallet;
  interact();closePanel();assert.equal(paid,wallet);
  vertices=[];tower19(q);assert(vertices.length>0&&vertices.every(Number.isFinite))
 }
 assert.equal(icons.size,4);assert.equal(spots.size,18);
 assert.equal(wallet,pre+12*75+5*250+1250);save(true);load();assert.equal(Object.keys(town19.stamps).length,18);
 view19();assert(!overhead16());graphics='LOW';qualityScale=.5;render();
 elapsed=170;advanceSky19(.1);assert.equal(weather,'OVERCAST');assert(sky19.cloud>0&&sky19.cloud<.14);
 console.log('PASS 18 visits, all tower styles, payouts once, reload, cutaway rooms, 3D return and cloud transition')
}`)
