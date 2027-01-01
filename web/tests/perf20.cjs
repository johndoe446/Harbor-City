const {run}=require('../server/headless.cjs')();
for(let trial=0;trial<4;trial++){
 let start=performance.now(),sum=run(`(()=>{let sum=0;for(let i=0;i<12000;i++){
  const q=tide17.shops[i%tide17.shops.length];
  sum+=local17(q.x+(i%10),q.z,5.5)?.lot||0
 }return sum})()`);
 console.log('12000 lookups ms',performance.now()-start,'checksum',sum)
}
