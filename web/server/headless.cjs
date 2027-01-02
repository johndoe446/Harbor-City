// Share the game's actual world construction and physics with Node.
// Browser-only render and event APIs are inert in this adapter.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert');
module.exports=function engine(simulationOnly=false,gpu=null){
const gl=gpu||new Proxy({STATIC_DRAW:1,ARRAY_BUFFER:2,createBuffer(){return {}},bindBuffer(){},bufferData(){},getShaderParameter(){return true},getProgramParameter(){return true}},{get:(o,k)=>k in o?o[k]:()=>0});
const ctx2=new Proxy({}, {get:(o,k)=>k in o?o[k]:()=>0});
const els=new Map();
function el(id){if(!els.has(id))els.set(id,{id,style:{},classList:{add(){},remove(){}},dataset:{},value:'',width:850,height:710,clientWidth:850,clientHeight:710,innerHTML:'',getContext:(t)=>t==='webgl'?gl:ctx2,addEventListener(){},querySelectorAll(){return []},after(){},insertAdjacentHTML(){},getBoundingClientRect(){return {left:0,top:0,width:850,height:710}},setPointerCapture(){}});return els.get(id)}
let data={};const context=vm.createContext({simulationOnly,document:{getElementById:el,body:el('body'),querySelector:el,querySelectorAll:()=>[],createElement:el},window:{matchMedia:()=>({matches:true}),addEventListener(){},devicePixelRatio:1},localStorage:{setItem(k,v){data[k]=v},getItem(k){return data[k]}},requestAnimationFrame(){},setTimeout(){},performance:{now:()=>1000},console,Math,assert});
const html=fs.readFileSync('src/index.html','utf8');
for(const [,f] of html.matchAll(/<script src="([\w.-]+)\?v=\d+"/g))if(f!=='mobile.js')vm.runInContext(fs.readFileSync('src/'+f,'utf8'),context,{filename:f});

return {context,el,data,run:code=>vm.runInContext(code,context)}
}
