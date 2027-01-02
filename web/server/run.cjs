'use strict';
const {actions26,service26}=require('./services.cjs');
const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const hash=t=>crypto.createHash('sha256').update(t).digest('hex');
const art=['#29cdb8','#ee7553','#d5a5ff','#efcf71'],skin=['#e5b588','#754630','#bd8465','#a4623f'];
function start({dbFile,code,port=0,host='127.0.0.1',cap=4,origin,preview=false}){
 if(preview&&host!=='127.0.0.1')throw Error('Preview requires loopback');
 if(!preview&&(!code||code.length<12))throw Error('Set HC_INVITE to at least 12 private characters');
 const db=new DatabaseSync(dbFile);const schema=db.prepare('PRAGMA user_version').get().user_version;if(schema>3)throw Error('Newer database schema');
 if(schema===0)db.exec(fs.readFileSync('server/001.sql','utf8'));
 if(schema<2)db.exec(fs.readFileSync('server/002.sql','utf8'));
 if(schema<3)db.exec(fs.readFileSync('server/003.sql','utf8'));
 const account=q=>({cut:q.cut,nails:q.nails,cash:q.cash,packs:q.packs,cargo:q.cargo,jobs:q.jobs,style:q.style,shop:q.shop,heat:q.heat,runs:q.runs});
 const add=db.prepare('INSERT INTO profiles(digest,name,look,style) VALUES(?,?,?,?)');
 const profile=db.prepare('SELECT id,name,look,cash,packs,cargo,jobs,style,shop,heat,runs,cut,nails,seq FROM profiles WHERE digest=?');
 const write=db.prepare('UPDATE profiles SET cash=?,packs=?,cargo=?,jobs=?,style=?,shop=?,heat=?,runs=?,cut=?,nails=?,seq=? WHERE id=?');
 const engine=require('./headless.cjs')(true);
 const world=engine.run(fs.readFileSync('server/world.js','utf8'));
 const sessions=new Map(),rates=new Map(),startTime=performance.now(),cpu=process.cpuUsage();
 let ticks=0,tickMs=0,maxTick=0,bytes=0,transactions=0,dbMs=0;
 function stats(){
  const use=process.cpuUsage(cpu);
  return {seconds:(performance.now()-startTime)/1000,clients:sessions.size,ticks,meanMs:tickMs/Math.max(1,ticks),maxTick,bytes,transactions,dbMs,cpuMs:(use.user+use.system)/1000,rss:process.memoryUsage().rss}
 }
 function update(q,action,seq){
  if(seq<=q.seq)return 'Already processed';
  if(seq!==q.seq+1)throw Error('Order');
  const change=new Map([[q,{...q,seq}]]);
  const me=change.get(q);let msg='';
  if(actions26.includes(action))msg=service26(me,action,world.venue(q));
  else if(action==='wash'||action==='laundry'){
   if(q.shop)msg='Already own a business';
   else if(q.cash<200)msg='Need $200';
   else{me.shop=action==='wash'?1:2;me.cash-=200;msg='Business opened · Pick a contract at Coast Provisions'}
  }else if(action==='salon'||action==='outfit'){
   if(q.cash<15)msg='Need $15';
   else{me.cash-=15;me.style=action==='salon'?(q.style&28)|((q.style+1)&3):q.style^16;msg='Style updated · −$15'}
  }else if(action==='night'||action==='linen'){
   if(!q.shop||q.cargo||!world.pickup(q))msg='Visit Coast Provisions counter empty-handed with a business';
   else if(action==='night'&&q.heat>=3)msg='Too much heat · Complete a regular supply run';
   else{me.cargo=action==='night'?2:3;msg='Order ready · Deliver inside Daybreak Market'}
  }else if(action==='buy'){
   if(!world.counter(q))msg='Find an open counter';
   else if(q.cash<12||q.packs>=20)msg='Check funds or bag space';
   else{me.cash-=12;me.packs++;msg='Supply pack · −$12'}
  }else if(action==='detail'){
   if(!world.canDetail(q))msg='Park the dirty crew car empty within 20 m of Blue Fin and visit the counter';
   else if(q.shop!==1){
    if(q.cash<10)msg='Need $10';
    else me.cash-=10
   }
  }else if(action==='repair'){
   if(q.packs<1||!world.service(q))msg='Bring a pack to a stopped car needing service';
   else me.packs--;
  }else if(action==='collect'){
   if(!world.pickup(q))msg='Find the Coast Provisions counter';
   else if(q.cargo)msg='Already carrying a crate';
   else{me.cargo=1;msg='Crate collected · Meet at Daybreak'}
  }else if(action==='deliver'){
   const buddy=[...sessions.values()].find(v=>v!==q&&v.cargo===1&&world.delivery(v)&&performance.now()-v.seen<2000);
   if(world.delivery(q)&&(q.cargo===2||q.cargo===3)){
    const night=q.cargo===2,pay=night?145:80;
    me.runs++;me.cash+=pay;me.heat=night?q.heat+1:Math.max(0,q.heat-2);me.cargo=0;
    msg=(night?'Fence paid':'Supply order complete')+' · +$'+pay
   }else if(!world.delivery(q)||q.cargo!==1||!buddy)msg='Two couriers with crates needed at Daybreak';
   else{
    change.set(buddy,{...buddy});
    for(const v of change.values()){v.jobs++;v.cargo=0;v.cash+=175}
    msg='Double Drop · Both earned $175'
   }
  }
  const t=performance.now();
  db.exec('BEGIN IMMEDIATE');
  try{
   for(const v of change.values())write.run(v.cash,v.packs,v.cargo,v.jobs,v.style,v.shop,v.heat,v.runs,v.cut,v.nails,v.seq,v.id);
   db.exec('COMMIT')
  }catch(err){db.exec('ROLLBACK');throw err}
  for(const [v,next] of change)Object.assign(v,next);
  transactions++;dbMs+=performance.now()-t;
  return msg||world.act(q,action)
 }
 function leave(k,q){sessions.delete(k);world.drop(q)}
 const neutral=[0,0,0,false];
 let last=performance.now(),acc=0;
 const timer=setInterval(()=>{
  const now=performance.now();
  for(const [k,q] of sessions){
   if(now-q.seen>12000)leave(k,q);
   else if(now-q.seen>380)q.input=neutral
  }
  if(sessions.size){
   acc+=Math.min(125,now-last);
   while(acc>=1000/30){
    const t=performance.now();world.tick(1/30);const cost=performance.now()-t;
    ticks++;tickMs+=cost;maxTick=Math.max(maxTick,cost);acc-=1000/30
   }
  }
  last=now
 },12);
 const allowed=new Set([...actions26,'detail','door','ride','wave','return','buy','collect','deliver','repair','recover','wash','laundry','salon','outfit','night','linen','coupe','truck','sport','rally','touring','executive']);
 const files=new Map(fs.readdirSync('dist').filter(n=>/^[\w.-]+\.(html|css|webp|png|m4a|webmanifest|js)$/.test(n)).map(n=>['/'+n,n]));
 const server=http.createServer(async(req,res)=>{
  const answer=(status,data)=>{
   const text=JSON.stringify(data);bytes+=Buffer.byteLength(text);
   res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(text)
  };
  try{
   const path=req.url.split('?')[0];
   if(req.method==='GET'){
    const f=files.get(path==='/'?'/index.html':path);if(!f)return answer(404,{});
    const type={html:'text/html',css:'text/css',js:'text/javascript',m4a:'audio/mp4',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'}[f.split('.').pop()];
    res.writeHead(200,{'content-type':type,'x-content-type-options':'nosniff','cache-control':'no-cache'});
    if(f==='index.html')res.end(fs.readFileSync('dist/index.html','utf8').replace('<body>',`<body data-server="${preview?"preview":"19"}">`));
    else fs.createReadStream('dist/'+f).pipe(res);
    return
   }
   if(path!=='/crew'||req.method!=='POST'||req.headers['content-type']!=='application/json')return answer(400,{});
   if(req.headers.origin&&!preview&&req.headers.origin!==(origin||('http://'+req.headers.host)))return answer(403,{});
   const ip=req.socket.remoteAddress,now=performance.now();
   const rate=rates.get(ip)||{end:0};
   if(rate.end<now){rate.end=now+1000;rate.count=0;rate.joins=0;if(rates.size>1024)rates.clear();rates.set(ip,rate)}
   if(++rate.count>cap*25+12)return answer(429,{});
   let raw='';for await(const part of req){raw+=part;if(raw.length>1024)return answer(413,{})}
   let b;try{b=JSON.parse(raw)}catch{return answer(400,{})}
   if(b?.v!==19)return answer(426,{});
   let token=b.token;
   if(typeof token!=='string'||!/^([a-f0-9]{48})?$/.test(token))return answer(400,{});
   let key=hash(token),q=sessions.get(key);
   if(b.join){
    if(++rate.joins>cap+2)return answer(429,{});
    if(!token){
     if(!preview&&(typeof b.code!=='string'||!crypto.timingSafeEqual(Buffer.from(hash(b.code)),Buffer.from(hash(code)))))return answer(403,{});
     if(!Number.isInteger(b.style??0)||(b.style??0)<0||(b.style??0)>31)return answer(400,{});
     if(typeof b.name!=='string'||!/^[- A-Za-z0-9_]{2,16}$/.test(b.name)||!Number.isInteger(b.look)||b.look<0||b.look>15)return answer(400,{});
     if(sessions.size>=cap)return answer(409,{});
     token=crypto.randomBytes(24).toString('hex');key=hash(token);add.run(key,b.name,b.look,b.style??0)
    }
    if(!q){
     const row=profile.get(key);if(!row)return answer(401,{});
     if(sessions.size>=cap)return answer(409,{});
     const used=new Set([...sessions.values()].map(v=>v.seat));let seat=0;while(used.has(seat))seat++;
     q={...row,input:neutral,seat,seen:now,step:0,gait:0,health:100,shirt:art[row.look%4],skin:skin[row.look>>2]};
     world.add(q);sessions.set(key,q)
    }
    q.seen=now;return answer(200,{token,id:q.id,seq:q.seq,...account(q),...world.snapshot(q)})
   }
   if(!q)return answer(401,{});
   if(b.leave){leave(key,q);return answer(200,{})}
   if(now-q.seen<25)return answer(429,{});
   const i=b.input;
   if(!Array.isArray(i)||i.length!==4||!i.slice(0,3).every(Number.isFinite)||Math.abs(i[0])>1||Math.abs(i[1])>1||Math.abs(i[2])>1e6||typeof i[3]!=='boolean')return answer(400,{});
   if(b.action&&(!allowed.has(b.action)||!Number.isSafeInteger(b.seq)||b.seq>q.seq+1))return answer(400,{});
   q.seen=now;q.input=i;
   const message=b.action?update(q,b.action,b.seq):'';
   return answer(200,{...world.snapshot(q),seq:q.seq,message,...account(q)})
  }catch{if(!res.headersSent)answer(503,{error:'Session unavailable'})}
 });
 server.requestTimeout=5000;server.listen(port,host);
 return {server,stats,close:()=>{clearInterval(timer);server.closeAllConnections();server.close();db.close()}}
}
module.exports=start;
if(require.main===module){
 const preview=process.argv.includes('--preview')&&process.env.SITES_MANAGED_LINUX_CONTAINER==='1';
 const arg=k=>process.argv.includes(k)?process.argv[process.argv.indexOf(k)+1]:null;
 const app=start({host:arg('--host')||process.env.HC_HOST||'127.0.0.1',port:Number(arg('--port')||process.env.PORT||8080),origin:process.env.HC_ORIGIN,preview,code:process.env.HC_INVITE,dbFile:preview?':memory:':process.env.HC_DB||'harbor.sqlite'});
 app.server.on('listening',()=>console.log('Harbor City · port',app.server.address().port));
 process.on('SIGINT',stop);process.on('SIGTERM',stop);
 function stop(){console.log(app.stats());app.close();process.exit(0)}
}
