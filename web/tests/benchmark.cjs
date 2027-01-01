const start=performance.now();
const {run}=require("../server/headless.cjs")();
run("$('walk18').onclick();graphics='LOW';qualityScale=.55;gl.drawArrays=(t,k,n)=>{calls19++;tri19+=n/3};let calls19=0,tri19=0");
console.log('startup ms',performance.now()-start);
for(let j=0;j<4;j++){
 let s=performance.now();
 run("for(let i=0;i<120;i++)update(1/30)");
 let m=performance.now();
 run("calls19=tri19=0;for(let i=0;i<15;i++)render()");
 console.log('ms per tick, render CPU, calls, triangles, heap MB',(m-s)/120,(performance.now()-m)/15,run('calls19/15'),run('tri19/15'),process.memoryUsage().heapUsed/1e6)
}
