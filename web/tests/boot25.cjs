const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');
assert.match(html,/id="boot25"/);
const cache=new Map(),events=[],nodes=new Map();
const node=id=>{
 if(!nodes.has(id))nodes.set(id,{style:{},dataset:{},classList:{remove(){},add(){}},getContext:()=>gl,addEventListener(){},after(){},insertAdjacentHTML(){},querySelectorAll(){return []},remove(){this.removed=true},set textContent(s){events.push(s)}});
 return nodes.get(id)
};
const gl=new Proxy({MAX_TEXTURE_SIZE:1,getParameter:()=>4096,getProgramParameter:()=>true,getShaderParameter:()=>true,createBuffer:()=>({}),getExtension:()=>null},{get:(o,k)=>k in o?o[k]:()=>0});
async function boot(fail=false,compact=false){
 let installs=0;
 nodes.clear();events.length=0;
 const window={addEventListener(){},matchMedia:()=>({matches:false}),devicePixelRatio:1};
 const env={window,simulationOnly:true,document:{readyState:"complete",getElementById:node,body:node('body'),querySelector:node,querySelectorAll:()=>[],createElement:node},localStorage:{getItem(){},setItem(){}},location:{protocol:'https:'},navigator:{deviceMemory:compact?4:8,serviceWorker:{register:async()=>{installs++}}},performance:{now:()=>10},Response,console:fail?{error:e=>assert.match(e.message,/WebGL unavailable/)}:console,setTimeout(){},requestAnimationFrame:f=>{if(!f.name)queueMicrotask(()=>f(1))},caches:{open:async()=>({match:async k=>cache.get(k)?.clone(),put:async(k,v)=>cache.set(k,v)})}};
 if(compact)env.caches.open=async()=>{throw Error("blocked")};
 if(fail)node('world').getContext=()=>null;
 vm.runInNewContext(fs.readFileSync('dist/tide.js','utf8'),env);
 assert(window.harborReady25);await window.harborReady25;
 if(fail){assert.equal(node('retry25').hidden,false);return}
 assert.equal(installs,1);assert(node('boot25').removed);assert.equal(node('game').inert,false);
 assert(events.includes('Building the waterfront'));assert(events.includes('Preparing reflections'));
 assert.equal(typeof node('play').onclick,'function');
}
(async()=>{await boot();assert.equal(cache.size,2);const original=[...cache.values()];await boot();assert.deepEqual([...cache.values()],original);assert.deepEqual([...cache.keys()],["./surface-512","./sky-1024"]);await boot(false,true);await boot(true);console.log('PASS production bundle boot, warm cache, controls and failure recovery')})().catch(e=>{console.error(e);process.exitCode=1})
