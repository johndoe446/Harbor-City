#include "../Source/HarborCity/SaveData.h"
#include "../Source/HarborCity/Route.h"
#include "../Source/HarborCity/StreamPlan.h"
#include <cassert>
#include <iostream>
#include <fstream>
#include <chrono>
int main(){
 using namespace hc;std::ifstream f("Content/HarborData/City.tsv");std::ostringstream s;s<<f.rdbuf();
 County c;assert(c.read(s.str()));
 for(auto bad:{"box\t0\t0\tnan\t300","road\t0\t0\tinf\t0\t7","mesh\t\t10\t1000\t2\t0"}){
  County b;assert(!b.read(std::string(bad)+"\n"+s.str()));
 }
 c.enter();c.cash=5000;c.ledger.trade(0,c.cash);c.ledger.trade(2,c.cash);
 int saves=0,driving=0,swaps=0;double travel=0;
 for(int i=0;i<216000;++i){
  if(i%15000==0)c.weather.cycle();
  if(i%3000==0){c.swap();swaps++;}
  if(i%18000==17400){
   if(c.ride>=0)c.cars[c.ride].speed=0;
   c.enter();
  }
  if(i%18000==17999&&c.ride<0)c.enter();
  if(c.ride>=0)driving++;
  Pt prev=c.pos();
  bool walking=c.ride<0;
  c.tick({walking?(i%60<30?.4:-.4):i%530<320?1.:-.7,walking?0.:std::sin(i*.002)*.74,i%479>435},1./60);
  double dist=(prev-c.pos()).length();assert(std::isfinite(dist)&&dist<2);travel+=dist;
  for(auto& x:c.cars)assert(std::isfinite(x.p.z)&&std::isfinite(x.p.x)&&x.fuel<=100&&x.fuel>=0&&x.damage<=100);
  if(i%3600==3599){
   auto bytes=Journal::pack(c,1+saves);uint64_t seq=0;
   assert(Journal::load(c,bytes,seq)&&bytes==Journal::pack(c,seq));++saves;
   assert(c.nearby.empty()&&c.sweep.frames==0);
  }
 }
 assert(driving>0&&driving<216000&&saves==60&&c.cars.size()==76&&c.people.size()==116);
 std::cout<<"PASS stress 216000 steps, "<<driving<<" driving, "<<216000-driving<<" on foot, "<<travel<<" m integrated, "<<saves<<" round trips, "<<swaps<<" switches\n";
 // Direct collision checks across advancing positions, including top speed,
 // using the exact same timestep and swept candidate cache as the game.
 c.ride=0;c.cars[0].cruise=0;c.sweep.frames=0;
 for(int i=0;i<6000;i++){
  Pt p{-240.+(i%350)*1.47,-235.+(i/350)*29.};
  c.player().p=p;c.cars[0].p=p;c.refreshDrive();
  for(double dx:{-3.,0.,3.}){Pt q=p+Pt{dx,.47};assert(c.closeCar(q,1.15,c.sweep)==c.hitsCar(q,1.15,0));}
 }
 std::cout<<"PASS 18000 broad-phase comparisons against all cars\n";
}
