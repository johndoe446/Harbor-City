'use strict';
const actions26=['dispatch','settle',...['cut','polish'].flatMap(id=>[0,1,2,3].map(k=>id+k))];
function service26(me,action,lot){
 if(!actions26.includes(action))return 'Unknown service';
 if(action==='dispatch'||action==='settle'){
  const home=me.shop===1?140:112,other=home===140?112:140;
  if(!me.shop)return 'Business ownership required';
  if(action==='dispatch'){
   if(lot!==home||me.cargo)return 'Start empty-handed at your business counter';
   me.cargo=4;
   return 'Towel exchange · Take the order to '+(other===112?'Spin Cycle':'Blue Fin')
  }
  if(me.cargo!==4||lot!==other)return 'Visit the receiving business counter';
  me.cash+=105;me.cargo=0;me.runs++;me.heat=Math.max(0,me.heat-1);
  return 'Towel exchange · +$105'
 }
 const hair=action.startsWith('cut'),field=hair?'cut':'nails',price=hair?25:12,value=Number(action.at(-1));
 if(lot!==(hair?79:106))return 'Visit the right counter';
 if(me[field]===value)return 'Already wearing this style';
 if(me.cash<price)return 'Insufficient funds';
 me[field]=value;me.cash-=price;
 return 'Style saved · −$'+price
}
module.exports={actions26,service26}
