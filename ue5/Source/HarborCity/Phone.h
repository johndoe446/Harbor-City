#pragma once
#include "County.h"
namespace hc {
struct Phone{
 bool open=false;
 int choice=0;
 static constexpr int rows=12;
 void move(int by){choice=(choice+by+rows)%rows;}
 static std::string text(const County& g,int i){
  auto& l=g.ledger;
  switch(i){
   case 0:return l.level==0?"Buy Pier Pantry   $600":l.level==3?"Pier Pantry   fully expanded":"Expand shop   $"+std::to_string(l.level*800);
   case 1:return "Order 12 units   $36";
   case 2:return l.staff?"End clerk shift":"Hire clerk   $90 plus $18 / hour";
   case 3:return "Set unit price   $"+std::to_string(l.price==11?6:l.price+1);
   case 4:return "Collect till   $"+std::to_string(std::max(0,l.till-18*l.staff));
   case 5:return l.flat?"Travel to Marina flat":"Buy Marina flat   $2400";
   case 6:return g.ride<0?"Repairs   park a vehicle":"Repair   $"+std::to_string(int(std::ceil(g.cars[g.ride].damage*2)));
   case 7:return g.ride<0?"Engine tune   park a vehicle":g.cars[g.ride].tune>=3?"Engine at maximum level":"Tune engine   $"+std::to_string(175*(g.cars[g.ride].tune+1));
   case 8:return "Cycle paint finish";
   case 9:return "Emergency fuel   empty tanks only";
   case 10:return "Next side job";
   default:return "Cancel side job / restart chapter";
  }
 }
 void apply(County& g){
  if(choice==5&&g.ledger.flat)g.home();
  else if(choice<6)g.say(g.ledger.trade(choice,g.cash));
  else if(choice<10)g.garage(choice-6);
  else if(choice==10)g.cycle();
  else{g.side=-1;g.resetRoute();g.say("Returned to the story contact");}
  open=false;
 }
};
}
