'use strict';
const fs=require('node:fs'),terser=require('terser'),path=require('node:path');
const source=f=>fs.readFileSync(path.join('src',f),'utf8');
const write=(f,v)=>fs.writeFileSync(path.join('dist',f),v);
async function generate(){
 const html=source('index.html');
 const files=[...html.matchAll(/<script src="([\w.-]+)\?v=26"><\/script>/g)].map(m=>m[1]);
 if(files.length!==26)throw Error('Unexpected script list '+files);
 const js=files.map(f=>source(f)).join('\n;\n');
 // Bundle as classic scripts, keeping WebGL uniform/property names.
 const mini=async code=>(await terser.minify(code,{ecma:2022,compress:{passes:2,toplevel:true},mangle:{toplevel:true},format:{comments:false}})).code;
 // Keep the synchronous source adapter for server and simulation tests.
 let staged=js;
 function hook(anchor,value){
  if(staged.split(anchor).length!==2)throw Error('Startup hook changed: '+anchor);
  staged=staged.replace(anchor,()=>value)
 }
 hook('const detailTexture=createDetailTexture();',`
 await stage25(1,'Preparing surface detail');
 const compact25=(navigator.deviceMemory||8)<=4||window.matchMedia('(pointer:coarse)').matches||gl.getParameter(gl.MAX_TEXTURE_SIZE)<1024;
 const side25=compact25?256:512;
 const detailTexture=createDetailTexture(side25,await bytes25('./surface-'+side25,side25*side25*4,()=>maps9(side25)));`);
 hook('function buildWorld(){','async function buildWorld(){');
 hook('expandWorld();drawRegionalWorld();', "await stage25(3,'Connecting districts');expandWorld();drawRegionalWorld();");
 hook('buildWorld();buildObstacleIndex();', "await stage25(2,'Building the waterfront');await buildWorld();await stage25(4,'Indexing streets');buildObstacleIndex();");
 hook('const tiles=noGpu20?', "await stage25(5,'Preparing city blocks');const tiles=noGpu20?");
 hook('bind19();crewSetup19();',`
 await stage25(6,'Preparing reflections');
 const skyWidth25=compact25?512:1024;
 gl.useProgram(pr);
 optics9=initOptics9(skyWidth25,await bytes25('./sky-'+skyWidth25,skyWidth25*skyWidth25*2,()=>panorama9(skyWidth25)));
 await stage25(7,'Lighting Market Street');
 marketBind21(pr);
 bind19();crewSetup19();`);
 const game=await mini(source('boot25.js')+`
 window.harborReady25=(async()=>{
 await stage25(0,'Compiling shaders');
 ${staged}
 document.getElementById('meter25').value=8;
 document.getElementById('game').inert=false;
 document.getElementById('boot25').remove();
 })().catch(failed25);`);
 write('tide.js',game);
 write('index.html',html.slice(0,html.indexOf('<script')).replace('<main id="game">',source('boot25.html')+'<main id="game" inert>')+'<script src="tide.js?v=26" onerror="document.getElementById(\'retry25\').hidden=false"></script></body></html>');
 write('style.css',source('style.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};,])\s*/g,'$1').replace(/;}/g,'}'));
 const list=['./','./index.html','./style.css?v=26','./tide.js?v=26','./bay.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
 const sw=source('sw.js').replace(/const ASSETS=.*?;/,'const ASSETS='+JSON.stringify(list)+';');
 // Stream sound on first use. The worker serves audio ranges from the local cache.
 write('sw.js',await mini(sw));
 console.log('Bundled',files.length,'scripts into',Buffer.byteLength(game),'bytes')
}
generate().catch(err=>{console.error(err);process.exitCode=1});
