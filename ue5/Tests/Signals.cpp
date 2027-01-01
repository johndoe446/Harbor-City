#include "../Source/HarborCity/County.h"
#include <cassert>
#include <iostream>
#include <fstream>
using namespace hc;
int main(){
 for(int i=0;i<240;++i){
  auto n=Signal::ahead(4,-22,0,1,i*.1),e=Signal::ahead(-22,-4,1,0,i*.1);
  assert(n.present&&e.present&&(n.red||e.red));
 }
 auto approaching=Passing::mix(8,15,12,false,false),leaving=Passing::mix(8,-15,12,false,false);
 auto wall=Passing::mix(8,15,12,true,false),farther=Passing::mix(25,15,12,false,false);
 assert(approaching.rate>leaving.rate&&wall.volume<approaching.volume&&wall.filter<approaching.filter&&farther.volume<approaching.volume);
 std::ifstream f("Content/HarborData/City.tsv");std::ostringstream records;records<<f.rdbuf();County g;assert(g.read(records.str()));
 g.cars={{{4,-36},0,2,9,9}};g.people.clear();g.player().p={-12,15};g.together=false;
 g.clock=6; // centre north-south red until time 18
 for(int i=0;i<600;i++)g.tick({},1./60);
 assert(g.cars[0].p.z<=-12.95&&g.cars[0].p.z>-14&&g.cars[0].speed==0);
 for(int i=0;i<360;i++)g.tick({},1./60);
 assert(g.cars[0].p.z>0);
 std::cout<<"PASS signal phases, vehicle stop and restart, attenuation, obstruction and Doppler math\n";
}
