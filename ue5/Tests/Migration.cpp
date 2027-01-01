#include "../Source/HarborCity/Phone.h"
#include "../Source/HarborCity/SaveData.h"
#include <cassert>
#include <fstream>
#include <iostream>
using namespace hc;
int main(){
 County g;std::ifstream input("Content/HarborData/City.tsv");std::ostringstream d;d<<input.rdbuf();assert(g.read(d.str()));
 Phone p;p.move(-1);assert(p.choice==11);p.move(1);g.cash=1200;p.apply(g);assert(g.ledger.level==1&&g.cash==600);
 for(int i=0;i<Phone::rows;i++)assert(!Phone::text(g,i).empty());
 g.enter();for(int v:{1,2}){
  auto all=Journal::pack(g,17);auto body=all.substr(all.find('\n')+1);
  std::istringstream s(body);std::string line;body.clear();
  for(int i=0;i<int(g.cars.size())+4+(v==2?2:0);i++){assert(std::getline(s,line));body+=line+"\n";}
  body[0]=char('0'+v);uint64_t seq=0;g.cash=30;
  assert(Journal::load(g,"HARBOR "+std::to_string(integrity(body))+"\n"+body,seq));
  assert(g.cash==600&&g.ride==0&&g.ledger.level==0&&seq==17);
 }
 std::cout<<"PASS menu wrap, trade and v20/v22 record migration\n";
}
