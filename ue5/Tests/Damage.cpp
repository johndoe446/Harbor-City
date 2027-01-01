#include "../Source/HarborCity/SaveData.h"
#include <cassert>
#include <fstream>
#include <iostream>
using namespace hc;
int main(){
 County g;std::ifstream f("Content/HarborData/City.tsv");std::ostringstream bytes;bytes<<f.rdbuf();assert(g.read(bytes.str()));
 auto& c=g.cars[0];impactDamage(c.damage,c.crush,0,1);assert(c.damage==0);
 impactDamage(c.damage,c.crush,0,25);assert(c.damage>20&&c.crush[0]>30&&c.crush[1]==0);
 assert(impactZone(-1,0,2,4)==2&&impactZone(0,-1,2,4)==1);
 auto v=deformCar(220,60,75,440,190,c.crush);assert(v[0]<190);
 auto rear=deformCar(-220,60,75,440,190,c.crush);assert(rear[0]==-220);
 auto wheel=deformCar(150,90,20,440,190,c.crush);assert(wheel[0]==150);
 uint64_t seq=0;auto str=Journal::pack(g,2);auto crush=c.crush;assert(Journal::load(g,str,seq));assert(g.cars[0].crush==crush);
 g.enter();assert(g.ride==0);g.cars[0].speed=0;g.cash=1000;g.garage(0);assert(g.cars[0].damage==0&&g.cars[0].crush==ImpactZones{});
 for(const auto& state:std::array<std::array<double,2>,2>{{{{100,100}},{{0,0}}}}){
  auto& disabled=g.cars[0];disabled.damage=state[0];disabled.fuel=state[1];disabled.speed=.04;
  g.drive(Input{-1,0,false},.1);
  assert(disabled.speed>=0);
 }
 std::cout<<"PASS directional damage, mesh deflection, body/wheel separation, persistent state and paid repairs\n";
}
