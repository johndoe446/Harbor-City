#include "../Source/HarborCity/SaveData.h"
#include <fstream>
#include <iostream>
#include <cassert>
using namespace hc;
int main(){
 County c;std::ifstream in("Content/HarborData/City.tsv");std::ostringstream data;data<<in.rdbuf();assert(c.read(data.str()));
 c.enter();c.swap();c.cash=700;c.wet=true;c.quality=3;c.firstPerson=true;
 c.stage=1;c.cars[0].fuel=58.5;
 auto first=Journal::pack(c,1);c.cash+=400;auto second=Journal::pack(c,2);
 uint64_t seq=0;assert(Journal::newest(c,first,second,seq)==1&&seq==2&&c.cash==1100);
 for(size_t n=0;n<second.size();n+=111)assert(!Journal::load(c,second.substr(0,n),seq));
 second[72]^=8;
 assert(Journal::newest(c,first,second,seq)==0&&seq==1&&c.cash==700&&c.active==1&&c.stage==1&&c.ride==0&&c.firstPerson&&c.cars[0].fuel==58.5);
 County invalid=c;invalid.stage=900;
 assert(!Journal::load(c,Journal::pack(invalid,4),seq)&&c.stage==1);
 for(size_t i=0;i<c.jobs.size();++i)for(size_t j=0;j<c.jobs[i].steps.size();++j)if(c.jobs[i].steps[j].kind=="recover"){
  c.chapter=int(i);c.stage=int(j);c.prepare();assert(c.recovery>=0);
  auto& target=c.cars[c.recovery];assert(!c.hitsCar(target.p,.8,c.recovery));
  assert((target.p-c.goal()->p).length()<=12);
 }
 std::cout<<"PASS dual bank, truncation, invalid state, party, mission, car, recovery spawns "<<first.size()<<" bytes\n";
}
