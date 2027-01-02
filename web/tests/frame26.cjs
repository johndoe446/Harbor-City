// Record the renderer's commands for offline GLES replay without a browser.
const fs=require('node:fs'),root=process.argv[2]||'/tmp/frame';
fs.mkdirSync(root,{recursive:true});
let id=0,seq=[],buffers=new Map();
const constants='ARRAY_BUFFER 8892 BLEND be2 CLAMP_TO_EDGE 812f COLOR_ATTACHMENT0 8ce0 COLOR_BUFFER_BIT 4000 COMPILE_STATUS 8b81 DEPTH_ATTACHMENT 8d00 DEPTH_BUFFER_BIT 100 DEPTH_COMPONENT16 81a5 DEPTH_TEST b71 DYNAMIC_DRAW 88e8 FLOAT 1406 FRAGMENT_SHADER 8b30 FRAMEBUFFER 8d40 FRAMEBUFFER_COMPLETE 8cd5 LINEAR 2601 LINEAR_MIPMAP_LINEAR 2703 LINK_STATUS 8b82 NEAREST 2600 ONE 1 ONE_MINUS_SRC_ALPHA 303 RENDERBUFFER 8d41 REPEAT 2901 RGBA 1908 SRC_ALPHA 302 STATIC_DRAW 88e4 TEXTURE0 84c0 TEXTURE1 84c1 TEXTURE_2D de1 TEXTURE_MAG_FILTER 2800 TEXTURE_MIN_FILTER 2801 TEXTURE_WRAP_S 2802 TEXTURE_WRAP_T 2803 TRIANGLES 4 UNSIGNED_BYTE 1401 VERTEX_SHADER 8b31'.split(' ');
const ops={getExtension:()=>null,getProgramParameter:()=>true,getShaderParameter:()=>true,checkFramebufferStatus:()=>0x8cd5};
for(let j=0;j<constants.length;j+=2)ops[constants[j]]=parseInt(constants[j+1],16);
let bound,active,used=new Set(),capture=false;
const gpu=new Proxy(ops,{get(o,k){return o[k]??((...args)=>{
 if(k==='texImage2D'&&args.length===6){
  const page=args.pop();
  args=[args[0],args[1],args[2],page.width,page.height,0,args[3],args[4],page.getContext('2d').getImageData(0,0,page.width,page.height).data]
 }
 if(k==='bindBuffer')bound=args[1];
 if(k==='vertexAttribPointer')active=bound;
 if(k==='drawArrays')used.add(active);
 if(k==='bufferData'&&args[2]===ops.STATIC_DRAW&&!capture){
  buffers.set(bound,args[1]);seq.push(['static',bound]);return
 }
 let ret=/^(create|get)/.test(k)?++id:undefined;
 seq.push([k,ret,...args.map(a=>{
 if(ArrayBuffer.isView(a)&&a.length>16){let file='data'+(++id);fs.writeFileSync(root+'/'+file,Buffer.from(a.buffer,a.byteOffset,a.byteLength));return {file}}
 return ArrayBuffer.isView(a)?Array.from(a):a
 })]);return ret
})}});
const {run}=require('../server/headless.cjs')(false,gpu);
run("$('walk18').onclick();graphics='HIGH';qualityScale=1;canvas.clientWidth=960;canvas.clientHeight=540;camPos=[500,2,500];"+(process.argv[3]||''));
capture=true;
const {createCanvas}=require('@napi-rs/canvas');
run('document').createElement=tag=>{if(tag==='canvas')return createCanvas(1,1);throw Error(tag)};
run('const qaSurface=createDetailTexture(512);optics9=initOptics9(1024)');
const start=performance.now();run('render()');
console.log({cpuMs:performance.now()-start,draws:seq.filter(a=>a[0]==='drawArrays').length,triangles:seq.reduce((n,a)=>n+(a[0]==='drawArrays'?a[4]/3:0),0),heap:process.memoryUsage().heapUsed});
for(const [k,v] of buffers)if(used.has(k))fs.writeFileSync(root+'/data'+k,Buffer.from(v.buffer,v.byteOffset,v.byteLength));
fs.writeFileSync(root+'/commands.json',JSON.stringify(seq));
