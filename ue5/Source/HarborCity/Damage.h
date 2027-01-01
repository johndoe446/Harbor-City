#pragma once
#include <algorithm>
#include <array>
#include <cmath>
namespace hc {
using ImpactZones=std::array<int,4>;
inline int impactZone(double side,double forward,double width,double length){
 return std::abs(forward)/length>=std::abs(side)/width?(forward>=0?0:1):(side<0?2:3);
}
inline void impactDamage(double& wear,ImpactZones& zones,int region,double approach){
 double delta=std::min(65.,.63*std::pow(std::max(0.,approach-2.2),1.35));
 wear=std::clamp(wear+delta,0.,100.);
 zones[region]=std::clamp(zones[region]+int(std::round(delta*1.6)),0,100);
}
// Local x is forward, y is right, z is height (centimetres).
inline std::array<double,3> deformCar(double x,double y,double z,double length,double width,const ImpactZones& q){
 const double u=y/(width*.5),v=x/(length*.5);
 auto fall=[](double t){t=std::clamp(t,0.,1.);return t*t;};
 double front=q[0]*.01*fall((v-.3)/.7),back=q[1]*.01*fall((-v-.3)/.7);
 double left=q[2]*.01*fall((-u-.35)/.65),right=q[3]*.01*fall((u-.35)/.65);
 // Preserve wheels and underbody below 28cm; blend continuously into panels.
 double body=std::clamp((z-28.)/34.,0.,1.);
 return {x+body*(length*.17*(back-front)+8*(left-right)*std::sin(x*.07+z*.08)),
         y+body*(width*.21*(left-right)+7*(front-back)*std::sin(z*.13+x*.07)),
         z+body*(21*(front+back)*std::sin(y*.08+z*.03)-15*(left+right)*std::max(0.,1-std::abs(v)))};
}
}
