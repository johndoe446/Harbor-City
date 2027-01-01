const {run}=require('../server/headless.cjs')();
run(`{
 $('walk18').onclick();
 const lot=tide17.parcels[108];
 Object.assign(p,station19(lot,1));wallet=1600;
 interact();$('invest19').onclick();
 const store=town19.shops[108];assert(store.stock===12&&wallet===880);
 $('work19').onclick();assert(town19.task);
 for(let i=0;i<3;i++){
  Object.assign(p,shiftGoal19());assert.equal(prompt18(),'PACK');interact()
 }
 assert(!town19.task&&wallet===1020&&town19.orders===1);
 const r=tide17.streets.find(r=>r.venues.some(v=>v.lot===lot));
 const entry=r.venues.find(v=>v.lot===lot);assert(entry.clear);
 const customer=resident17(r,0);
 Object.assign(customer,entry.gate);people=[customer];cars=[];
 Object.assign(p,{x:12,z:9});chars[1].x=9;
 assert(visit19(customer,entry,'SHOPPING',2));
 let entered=false,paid=false;
 for(let i=0;i<1200&&customer.trip;i++){
  elapsed+=1/30;stepDoors18(1/30);beginBodies();npcStep(customer,1/30);endBodies();
  if(indoor18(customer)===lot)entered=true;
  if(store.stock===11){paid=true;assert(entered)}
 }
 assert(paid&&entered&&!customer.trip&&!indoor18(customer)&&store.sales===1&&store.cash===18);
 Object.assign(p,station19(lot,1));interact();$('manage19').onclick();$('take19').onclick();
 assert(wallet===1038&&store.cash===0);
 $('manage19').onclick();$('price19').onclick();assert(store.price===24);
 $('staff19').onclick();assert(store.working&&wallet===918);
 staff19(50);assert(!store.working&&store.wages===0);
 trade19(lot,store,1);$('staff19').onclick();Object.assign(p,{x:-3400,z:80});day=12;
 staff19(50);assert(store.sales>=3&&store.wages===8&&store.cash>16);
 $('stock19').onclick();assert(store.stock>=19&&store.expenses===192);
 console.log('PASS stock, manager payroll, no overdrafts, pricing, remote demand');
 wallet=1038;
 closePanel();
 const home=tide17.parcels.find(q=>q.style==='flats');
 Object.assign(p,coords18(home,0,4));interact();$('own19').onclick();$('paint19').onclick();
 assert(wallet===493&&town19.homes[home.id]);closePanel();
 save(true);wallet=200;save(true);
 localStorage.setItem(slot16,'{truncated');load();
 assert.equal(wallet,493);assert(town19.homes[home.id]&&town19.shops[108].sales>=3);
 let old=JSON.parse(localStorage.getItem(slot16+'.backup'));delete old.town19;delete old.saveRevision;
 localStorage.setItem(slot16,JSON.stringify(old));load();assert.equal(town19.orders,0);
 assert(!decode19('{"wallet":100}'));
 console.log('PASS shop stake, shift, NPC entry/sale/exit, payout, home palette, interrupted save recovery and legacy load')
}`)
