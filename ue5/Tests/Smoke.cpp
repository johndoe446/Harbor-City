#include "../Source/HarborCity/County.h"
#include <fstream>
#include <cassert>
#include "../Source/HarborCity/MeshView.h"
#include <iostream>
#include <set>
#include <cstring>
using namespace hc;
int main(){
 std::ifstream file("Content/HarborData/City.tsv");
 County c;std::ostringstream bytes;bytes<<file.rdbuf();assert(c.read(bytes.str()));
 assert(c.stations.size()==9&&c.roads.size()>1000&&c.people.size()>50);
 std::ifstream meshes("Content/HarborData/Meshes.hcb",std::ios::binary);
 int total=0,triangles=0;std::set<std::string> keys;
 for(const auto& m:c.assets){
  assert(m.start==total&&m.size>48&&keys.insert(m.key).second);
  std::vector<char> buf(m.size);meshes.read(buf.data(),m.size);assert(meshes);
  MeshView view;assert(view.open((const uint8_t*)buf.data(),buf.size()));
  for(unsigned j=0;j<view.n;j++){float xyz[3];view.read(j,xyz);
   for(float coord:xyz)assert(std::isfinite(coord)&&std::abs(coord)<2000000);}
  for(unsigned j=0;j<view.total+view.proxy;j++)assert(view.index(j)<view.n);
  triangles+=view.total/3;
  total+=m.size;
 }
 assert(meshes.peek()==EOF&&keys.count("base"));
 for(int i=0;i<150;i++)assert(keys.count("c"+std::to_string(i)));
 for(int i=0;i<10;i++)for(int f=0;f<(i<2?13:5);f++)assert(keys.count("p"+std::to_string(i)+"_"+std::to_string(f)));
 std::cout<<keys.size()<<" checked meshes, "<<triangles<<" triangles, "<<c.roads.size()<<" road segments\n";
 c.party();c.swap();assert(c.active==1&&!c.together);c.swap();c.party();
 assert(!c.blocked(c.pos(),.33)&&!c.hitsCar(c.pos(),.33));
 c.enter();assert(c.ride==0);
 for(int i=0;i<90;i++)c.tick({1,0,false},1./60);
 std::cout<<"Driven "<<c.pos().z-28<<" m\n";assert(c.pos().z>31);
 for(int i=0;i<120;i++)c.tick({0,0,true},1./60);
 c.enter();assert(c.ride==-1);c.cycle();assert(c.side==33);
 for(int i=0;i<14;i++){c.cycle();}assert(c.side==-1);
 int visited=0;
 for(int i=0;i<47;i++){
  if(i>=33)c.side=i;
  for(int j=0;j<(int)c.jobs[i].steps.size();j++){
   const Step& g=c.jobs[i].steps[j];bool ok=false;
   for(int x=-10;x<=10&&!ok;x++)for(int z=-10;z<=10;z++)if(x*x+z*z<=121&&!c.blocked(g.p+Pt{double(x),double(z)},1))ok=true;
   if(!ok)std::cout<<"blocked "<<i<<' '<<j<<std::endl;
   assert(ok);assert(c.goal()==&g);c.player().p=g.p;c.ride=g.kind=="recover"?c.recovery:g.kind=="drive"?(c.recovery>=0?c.recovery:0):-1;
   if(i>=33){c.firstPerson=true;c.ride=(i==39||i==41)?-1:0;c.cars[0].speed=0;}
   if(i==41){c.interact();c.clock+=2;}
   c.heat=0;c.cars[0].fuel=100;c.interact();visited++;
  }
  assert(c.stage==0);
 }
 assert(!c.job()&&c.cash>350);std::cout<<visited<<" route triggers checked via synthetic arrivals\n";
 c.ride=0;c.player().p=c.stations[0];c.cars[0].fuel=20;c.interact();assert(c.cars[0].fuel==100);
 for(int i=0;i<150;i++){c.cars[0].id=i;c.tick({1,-.2,false},1./60);assert(std::isfinite(c.pos().x));}
 std::cout<<"PASS\n";
}
