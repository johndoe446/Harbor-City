#pragma once
#include "County.h"
namespace hc {
inline std::vector<Prop> district(const County& g){
 auto out=g.props;
 unsigned n=0;
 for(auto b:g.blocks){
  if(b.w<8.5||b.h<8.5||b.p.sq()>210*210)continue;
  double dz=std::round(b.p.z/80)*80-b.p.z;
  int side=dz>0?1:-1;
  if(std::abs(dz)>b.h+10)
   out.push_back({b.p.x,b.p.z+side*(b.h+.40),.12,8+int(n%3),side>0?0:2,2,.4});
  if(n%4==1)out.push_back({b.p.x,b.p.z,0,12,0,double(18+(n*17)%26),8});
  ++n;
 }
 for(int x=-235;x<240;x+=10)
  out.push_back({double(x),-80,13,13,0,double((x+235)%40==20),6});
 for(int z=-160;z<=160;z+=80)for(int x=-190;x<190;x+=17)
  out.push_back({double(x),z+(x%2?7.6:-7.6),.032,11,0,4,1});
 return out;
}
}
