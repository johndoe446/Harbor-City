const {run}=require('../server/headless.cjs')();
run(`{
 $('walk18').onclick();graphics='HIGH';qualityScale=1;
 vertices=[];shadowEllipse(0,0,1,1);box(1,0,1,1,1,1,'#ffcc77');shadowEllipse(1,1,1,1);
 const grouped=packFrame15();assert.equal(solidCount26,36);
 for(let i=0;i<grouped.length;i+=27)assert.equal(grouped[i+8]===50,i>=solidCount26*9);
 const q=doorway18();assert(q);
 for(const lot of tide17.parcels.filter(q=>q.shop)){
  let a=display26(lot);assert(a.length>0&&a.every(Number.isFinite));
  for(let i=0;i<a.length;i+=9)assert(Math.abs(u18(lot,a[i],a[i+2]))>=1.18);
  assert(cases26.size<=12)
 }
 assert.equal(decode26({fps:0,scale:Infinity}).fps,60);
 openPanel('settings');$('advanced26').onclick();$('opt26fps').onclick();$('cancel26').onclick();assert.equal(prefs26.fps,60);
 $('advanced26').onclick();$('opt26fps').onclick();$('opt26scale').onclick();$('apply26').onclick();
 assert.equal(JSON.parse(localStorage.getItem('harbor-view26')).fps,30);assert(!frameGate(19,0));assert(frameGate(34,0));
 render();assert.equal(canvas.width,Math.round(canvas.clientWidth*.65));
 $('advanced26').onclick();$('reset26').onclick();$('apply26').onclick();assert.equal(prefs26.fps,60);
 openPanel('pause');let saved=[camYaw,camPitch,graphics,qualityScale,look10,day,weather,cameraMode];
 $('photo12').onclick();$('orbit26').oninput({target:{value:'125'}});$('focal26').oninput({target:{value:'85'}});$('sky26').onclick();
 assert.equal(photoState26.lens,85);assert.notEqual(photoState26.light,look10);
 $('exitPhoto').onclick();assert(!photoState26&&!paused);
 assert.deepEqual(saved,[camYaw,camPitch,graphics,qualityScale,look10,day,weather,cameraMode]);
 // A roof now intercepts drops. Check exact unobstructed counts separately.
 const oldDrops=rainDrops;
 rainDrops=oldDrops.map(d=>({...d,y:2}));
 const oldGrid=new Map(obstacleGrid);obstacleGrid.clear();
 for(const n of [1,2,4]){prefs26.weather=n;vertices=[];showers26(()=>true);assert.equal(vertices.length,n*27*rainDrops.length);assert(vertices.every(Number.isFinite))}
 for(const [key,bucket] of oldGrid)obstacleGrid.set(key,bucket);
 rainDrops=oldDrops;vertices=[];showers26(()=>true);assert(vertices.length>0&&vertices.every(Number.isFinite));
 console.log('PASS 673 shop cases, clear doorways, display settings, photo isolation and rain density')
}`)
