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
 const a=await join(0);
 await sleep(90);await poll(a);
 assert.equal((await action(a,'cut1')).cash,350);
 assert.equal((await action(a,'detail')).cash,350);
 for(const [id,model] of [['rally',157],['touring',158],['executive',159]])assert.equal((await action(a,id)).car[7],model);
 await move(a,1,13,120);await move(a,1,-70,300);await move(a,-27,-70,120);await move(a,-27,-66.5);
 assert.equal((await action(a,'door')).message,'Door open');
 await sleep(550);await move(a,-27,-53.8);
 const client=await join(1);
 assert.equal((await action(a,'cut1')).cash,325);
 await poll(client);
 assert.equal(client.state.players.find(q=>q[0]===a.id)[12],1);
 assert.equal((await action(a,'cut1')).cash,325);
 app.close();app=null;await launch();
 const back=await join(0,a.token);await sleep(70);await poll(back);
 assert.equal(back.state.cut,1);assert.equal(back.state.cash,325);
 console.log('PASS garage, walking to barber, payment, peer appearance and restart')
}
main().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{app?.close();fs.rmSync(tmp,{recursive:true})})
