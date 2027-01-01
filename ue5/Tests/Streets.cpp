#include "../Source/HarborCity/Route.h"
#include <cassert>
#include <fstream>
#include <iostream>
#include <set>
int main(){
 using namespace hc;
 std::ifstream f("Content/HarborData/City.tsv");std::ostringstream s;s<<f.rdbuf();County g;assert(g.read(s.str()));
 std::set<int> kinds;int faces=0;
 for(auto& p:g.props){
  kinds.insert(p.kind);assert(g.wall({p.x,p.z},.05)&&!g.road({p.x,p.z}));
  furniture(p,[&](Point3 a,Point3 b,Point3 c,Point3 d,uint32_t){
   ++faces;assert((b-a).cross(c-a).norm()>1e-7);assert((c-a).cross(d-a).norm()>1e-7);
   for(auto v:{a,b,c,d})assert(v.y>=p.y-.001&&v.y<5&&std::abs(v.x-p.x)<1.4&&std::abs(v.z-p.z)<1.4);
  });
 }
 assert(kinds.size()==8);Navigator nav;nav.build(g.roads);int paths=0,total=0;
 for(auto& j:g.jobs){
  auto from=g.pos();for(auto& stop:j.steps){
   nav.route(from,stop.p);++total;
   if(!nav.path.empty()){++paths;assert((nav.path.back()-stop.p).length()<125);}
   from=stop.p;
  }
 }
 std::cout<<g.props.size()<<" placements, "<<kinds.size()<<" kits, "<<faces*2<<" triangles. Connected stop pairs "<<paths<<"/"<<total<<"\n";
 assert(paths>=100);
}
