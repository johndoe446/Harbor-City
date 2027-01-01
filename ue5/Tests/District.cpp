#include "../Source/HarborCity/District.h"
#include "../Source/HarborCity/Route.h"
#include <cassert>
#include <fstream>
#include <iostream>
#include <set>
int main(){
 using namespace hc;
 std::ifstream f("Content/HarborData/City.tsv");std::ostringstream s;s<<f.rdbuf();County g;assert(g.read(s.str()));
 int counts[14]={},faces=0;
 for(auto p:district(g)){
  ++counts[p.kind];
  furniture(p,[&](Point3 a,Point3 b,Point3 c,Point3 d,uint32_t){
   ++faces;assert((b-a).cross(c-a).norm()>1e-7);assert((c-a).cross(d-a).norm()>1e-7);
  });
 }
 for(int i=8;i<14;i++){std::cout<<i<<" "<<counts[i]<<std::endl;assert(counts[i]);}
 std::cout<<faces<<" total faces\n";
}
