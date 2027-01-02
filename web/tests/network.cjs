const start=require('../server/run.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const tmp=fs.mkdtempSync(require('node:os').tmpdir()+'/harbor-'),dbFile=tmp+'/crew.sqlite',code='Harbor-Test-Only';
const sleep=t=>new Promise(ok=>setTimeout(ok,t));
let app,url;const idle=[0,0,0,false];
async function launch(cap=4){
 app=start({dbFile,code,cap});await new Promise(ok=>app.server.once('listening',ok));
 url='http://127.0.0.1:'+app.server.address().port+'/crew'
}
async function send(body,status=200){
 const res=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({v:19,...body})});
 assert.equal(res.status,status,'unexpected HTTP status for '+(body.action||'snapshot'));
 return res.json()
}
async function join(n,token=''){
 const s=await send({join:true,token,name:'Guest '+n,look:n%16,code});return {token:s.token,id:s.id,seq:s.seq}
}
async function poll(c,input=idle,action='',extra={}){
 const s=await send({token:c.token,input,action,seq:c.seq+1,...extra});
 c.seq=s.seq;c.state=s;c.me=s.players.find(a=>a[0]===c.id);
 return s
}
async function move(c,x,z,limit=65){
 for(let i=0;i<limit;i++){
  const dx=x-c.me[1],dz=z-c.me[2],d=Math.hypot(dx,dz);
  await sleep(70);
  if(d<.33){await poll(c);return}
  await poll(c,[dz/d,dx/d,0,d>1.55])
 }
 throw Error('could not reach '+x+' '+z+' from '+JSON.stringify(c.me))
}
async function action(c,a){await sleep(80);return poll(c,idle,a)}
async function main(){
 await launch();
 await send({join:true,token:'',name:'test',code:'denied',look:1},403);
 const a=await join(0),b=await join(1);
 await sleep(70);await poll(b);assert.equal(b.state.players.length,2);
 await poll(a,idle,'door',{cash:99999,x:9000});
 assert.equal(a.state.cash,350);assert(a.me[1]<30);
 await sleep(525);await poll(b);assert(b.state.doors.some(d=>d[0]===108&&d[2]===1));
 await move(a,29.5,14);await poll(b);await move(b,27,14);await move(b,27,26);await move(b,28.45,26);
 assert.equal((await action(b,'buy')).cash,338);
 await sleep(60);const copy=await poll(b,idle,'buy',{seq:b.seq});
 assert.equal(copy.cash,338);assert.equal(copy.packs,1);
 await action(b,'collect');assert(b.state.cargo);
 await poll(a);await move(a,27,14);
 if(!a.state.doors.find(d=>d[0]===108&&d[1])){await action(a,'door');await sleep(530)}
 await move(a,27,26);await action(a,'collect');assert(a.state.cargo);
 await Promise.all([action(a,'buy'),action(b,'buy')]);assert.equal(a.state.cash,338);assert.equal(b.state.cash,326);
 console.log('PASS independent HTTP clients, shared entrance, two shoppers inside, concurrent purchases, duplicate suppression, crates');
 await action(a,'return');await action(b,'return');
 await move(a,27,11.4);await action(a,'ride');assert.equal(a.state.car[6],a.id);
 await move(b,25.7,11.6);await action(b,'ride');assert(b.me[8]);
 await poll(a,[1,0,0,false]);await sleep(300);await poll(a);await poll(b);
 assert(b.me[1]>27&&b.me[8]);assert.equal(b.state.car[6],a.id);
 assert.equal(b.state.car.length,13);assert(b.state.car[10]>0&&b.state.car[11]>=1&&Number.isFinite(b.state.car[12]));
 assert(Math.abs(b.me[1]-b.state.players.find(q=>q[0]===a.id)[1])<.01);
 await send({token:a.token,leave:true});await sleep(60);await poll(b);assert(!b.state.car[6]);
 const again=await join(0,a.token);assert.equal(again.id,a.id);await sleep(60);await poll(again);
 assert(again.state.cargo&&again.state.packs===1);
 console.log('PASS shared moving vehicle, driver disconnect and reconnect');
 await sleep(55);await send({token:b.token,input:[1,0,null,true]},400);
 console.log('Functional run',app.stats());app.close();app=null;
 await launch(32);const reload=await join(1,b.token);await sleep(60);await poll(reload);assert.equal(reload.state.cash,326);assert.equal(reload.state.packs,2);assert(reload.state.cargo);
 console.log('PASS database restart, cash, inventory and mission recovery');
 // Return the two couriers to the curb, walk east and enter Daybreak.
 await action(reload,'return');
 const mate=await join(0,a.token);
 await sleep(60);await poll(mate);
 const lead=reload,second=mate;
 for(const u of [lead,second]){
  await pollAfter(u);
  if(u.me[1]<26.5)await move(u,u.me[1],12);
  await move(u,53,12,115);await move(u,53,14);
  if(!u.state.doors.some(d=>d[0]===109&&d[1])){await action(u,'door');await sleep(500)}
  await move(u,53,26.25);
  if(u===lead)await move(u,54.4,26.25)
 }
 async function pollAfter(u){await sleep(60);await poll(u)}
 await pollAfter(lead);
 const pair=await Promise.all([action(lead,'deliver'),action(second,'deliver')]);
 await pollAfter(lead);await pollAfter(second);
 assert.equal(lead.state.jobs,1,JSON.stringify(pair.map(v=>[v.message,v.jobs])));
 assert.equal(second.state.jobs,1);assert.equal(lead.state.cash,501);assert.equal(second.state.cash,513);
 const check=await action(lead,'repair');assert.equal(check.packs,2,'service out of range');
 console.log('PASS two in-world pickups, restart, simultaneous turn-in and exactly one shared payout');
 await send({token:mate.token,leave:true});
 await send({token:reload.token,leave:true});
 const owner=await join(9);
 await sleep(90);await poll(owner);
 await action(owner,'laundry');assert.equal(owner.state.cash,150);
 if(!owner.state.doors.some(d=>d[0]===108&&d[1])){await action(owner,'door');await sleep(550)}
 await move(owner,27,26);await action(owner,'night');assert.equal(owner.state.cargo,2);
 await action(owner,'return');await move(owner,27,12);await move(owner,53,12,115);await move(owner,53,14);
 if(!owner.state.doors.some(d=>d[0]===109&&d[1])){await action(owner,'door');await sleep(550)}
 await move(owner,53,26.25);await action(owner,'deliver');
 assert.equal(owner.state.cash,295);assert.equal(owner.state.heat,1);assert.equal(owner.state.runs,1);
 await action(owner,'deliver');assert.equal(owner.state.cash,295);
 await send({token:owner.token,leave:true});
 console.log('PASS owner pickup, solo fence delivery, heat and duplicate payout prevention');
 const clients=[];
 for(const count of [2,4,8,16,32]){
  while(clients.length<count)clients.push(await join(clients.length+3));
  const base=app.stats(),times=[];
  for(let i=0;i<30;i++){
   await sleep(100);
   await Promise.all(clients.map(async(c,k)=>{
    const t=performance.now();
    await poll(c,[i%2?.2:-.2,0,k*.37,false],i===9?'wave':'');times.push(performance.now()-t);
    assert.equal(c.state.players.length,count)
   }))
  }
  const end=app.stats();times.sort((a,b)=>a-b);
  console.log(JSON.stringify({count,polls:times.length,seconds:end.seconds-base.seconds,p95:times[Math.floor(times.length*.95)],bytesPerSecond:(end.bytes-base.bytes)/(end.seconds-base.seconds),tickMs:(end.meanMs*end.ticks-base.meanMs*base.ticks)/(end.ticks-base.ticks),cpuMs:end.cpuMs-base.cpuMs,rss:end.rss,dbMs:end.dbMs-base.dbMs}))
 }
}
main().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{if(app)app.close();fs.rmSync(tmp,{recursive:true})})
