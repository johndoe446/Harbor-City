const assert=require('node:assert/strict'),fs=require('node:fs'),start=require('../server/run.cjs');
const dir=fs.mkdtempSync('/tmp/hc24-'),dbFile=dir+'/test.db';
let app,url,token='',seq=0;
async function launch(){
 app=start({dbFile,preview:true});await new Promise(r=>app.server.once('listening',r));
 url='http://127.0.0.1:'+app.server.address().port+'/crew'
}
async function send(extra){
 await new Promise(r=>setTimeout(r,55));
 const res=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({v:19,token,input:[0,0,0,false],...extra})});
 assert.equal(res.status,200);const s=await res.json();token=s.token||token;seq=s.seq;return s
}
async function run(){
 await launch();
 let s=await send({join:true,name:'Onyx',look:7,style:31});
 assert.equal(s.style,31);assert.equal(s.players[0][11],31);
 const act=action=>send({action,seq:seq+1});
 s=await act('wash');assert.equal(s.shop,1);assert.equal(s.cash,150);
 assert.equal((await send({seq,action:'wash'})).cash,150);
 assert.equal((await act('laundry')).cash,150);
 assert.equal((await act('night')).cargo,0);
 assert.equal((await act('coupe')).car[7],154);
 s=await act('salon');assert.equal(s.style,28);assert.equal(s.cash,135);
 app.close();app=null;await launch();s=await send({join:true});
 assert.equal(s.shop,1);assert.equal(s.style,28);assert.equal(s.cash,135);
 console.log('PASS profile replication, business ownership, duplicate protection, location gating, garage, salon and restart')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{app?.close();fs.rmSync(dir,{recursive:true})})
