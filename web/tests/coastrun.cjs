const {run}=require('../server/headless.cjs')();
run(`{
 $('walk18').onclick();trailPanel19($('panelContent'));$('tour20').onclick();
 const before=wallet;
 for(let i=0;i<4;i++){
  const t=circuit20[i];p.x=t.x;p.z=t.z;
  assert(!blocked(p.x,p.z,.38));
  p.car=i===0||i===3?cars[0]:null;checkpoint20();assert.equal(town19.tour||0,i);
  p.car=p.car?null:cars[0];if(p.car)p.car.speed=0;
  checkpoint20();assert.equal(town19.tour,i+1);
  assert.equal(read19().town19.tour,i+1)
 }
 checkpoint20();assert.equal(wallet,before+450);
 console.log('PASS four checkpoints, travel modes, save and single final payout')
}`)
