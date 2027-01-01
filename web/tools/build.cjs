'use strict';
const fs=require('node:fs'),terser=require('terser'),path=require('node:path');
const source=f=>fs.readFileSync(path.join('src',f),'utf8');
const write=(f,v)=>fs.writeFileSync(path.join('dist',f),v);
async function generate(){
 const html=source('index.html');
 const files=[...html.matchAll(/<script src="([\w.-]+)\?v=22"><\/script>/g)].map(m=>m[1]);
 if(files.length!==24)throw Error('Unexpected script list '+files);
 const js=files.map(f=>source(f)).join('\n;\n');
 // Bundle as classic scripts, keeping WebGL uniform/property names.
 const mini=async code=>(await terser.minify(code,{ecma:2022,compress:{passes:2,toplevel:true},mangle:{toplevel:true},format:{comments:false}})).code;
 const game=await mini(js);
 write('tide.js',game);
 write('index.html',html.slice(0,html.indexOf('<script'))+'<script src="tide.js?v=22"></script></body></html>');
 write('style.css',source('style.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};,])\s*/g,'$1').replace(/;}/g,'}'));
 const list=['./','./index.html','./style.css?v=22','./tide.js?v=22','./bay.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
 const sw=source('sw.js').replace(/const ASSETS=.*?;/,'const ASSETS='+JSON.stringify(list)+';');
 // Stream sound on first use. The worker serves audio ranges from the local cache.
 write('sw.js',await mini(sw));
 console.log('Bundled',files.length,'scripts into',Buffer.byteLength(game),'bytes')
}
generate().catch(err=>{console.error(err);process.exitCode=1});
