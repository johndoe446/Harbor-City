#include "../Source/HarborCity/SaveData.h"
#include <fstream>
#include <cassert>
#include <iostream>
using namespace hc;
int main(){
 std::ifstream f("Content/HarborData/City.tsv");std::ostringstream d;d<<f.rdbuf();
 County c;assert(c.read(d.str()));auto& l=c.ledger;
 l.trade(0,c.cash);assert(!l.level&&c.cash==350);
 c.cash=10000;l.trade(0,c.cash);l.trade(2,c.cash);assert(l.level==1&&l.staff==1&&c.cash==9310);
 l.tick(75,16,0);assert(l.stock==8&&l.wages==18&&l.till==76);
 l.trade(4,c.cash);assert(c.cash==9368&&l.till==18);l.trade(4,c.cash);assert(c.cash==9368);
 l.trade(1,c.cash);l.trade(5,c.cash);c.home();assert((c.pos()-Pt{205,45}).length()<10);
 for(auto t:c.cards){c.player().p=t;c.checkCards();}
 int old=c.cash;c.checkCards();assert(c.cash==old&&l.found==4095);
 c.player().p=c.cars[0].p;c.enter();c.garage(1);c.garage(2);
 assert(c.cars[0].tune==1&&c.cars[0].paint==1);
 c.cars[0].damage=20;c.garage(0);assert(c.cars[0].damage==0);
 std::string saved=Journal::pack(c,3);uint64_t seq=0;assert(Journal::load(c,saved,seq));assert(Journal::pack(c,seq)==saved);
 c.enter();c.side=41;c.player().p=c.goal()->p;c.interact();old=c.cash;c.interact();assert(c.cash==old);
 c.interact();c.clock+=2;c.interact();assert(c.cash==old+255&&c.side==-1);
 c.side=41;c.interact();assert(c.ledger.cast<0);
 c.side=35;c.ride=0;c.player().p=c.goal()->p;c.interact();assert(c.timeLeft==62);c.timeLeft=.01;c.tick({},.02);assert(c.stage==0&&l.failures==1);
 std::cout<<"PASS payroll, demand, ownership, persistence, purchases, all cards, timed fishing and trial expiry\n";
}
