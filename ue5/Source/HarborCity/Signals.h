#pragma once
#include <algorithm>
#include <cmath>
namespace hc {
struct Signal{
 bool present=false,red=false;
 double gap=0,x=0,z=0;
 // Stagger 25 central junctions. The two axes have 1 s of all-red clearance.
 static Signal ahead(double x,double z,double fx,double fz,double now){
  bool north=std::abs(fz)>.985;
  if((!north&&std::abs(fx)<.985)||std::abs(x)>220||std::abs(z)>220)return {};
  const double ix=std::round((x+fx*32.)/80.),iz=std::round((z+fz*32.)/80.);
  if(std::abs(ix)>2||std::abs(iz)>2)return {};
  double dx=80*ix-x,dz=80*iz-z;
  double along=dx*fx+dz*fz;
  if(along<8||along>51||std::abs(dx*fz-dz*fx)>8)return {};
  double cycle=std::fmod(now+30.+ix*1.2+iz*1.65,24.);
  bool green=north?cycle<11.:(cycle>=12&&cycle<23.);
  return {true,!green,along-13.,ix*80,iz*80};
 }
 double limit(double speed)const{
  if(!present||!red)return speed;
  return std::min(speed,std::sqrt(6.6*std::max(0.,gap)));
 }
};
struct Passing {
 double volume=0,rate=1,filter=17000;
 static Passing mix(double distance,double closing,double speed,bool obstructed,bool cabin){
  double attenuation=1./(1.+distance*distance/164.);
  double doppler=std::clamp(343./(343.-std::clamp(closing,-70.,70.)),.82,1.24);
  double level=.32*attenuation*(cabin?.45:1.)*(obstructed?.33:1.);
  return {level,(.64+std::abs(speed)*.042)*doppler,obstructed?950.:cabin?3300.:17000.};
 }
};
}
