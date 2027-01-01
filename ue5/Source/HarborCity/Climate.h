#pragma once
#include <cmath>
#include <algorithm>
#include <cstdint>
namespace hc {
struct Climate{
 enum Sky {Clear,Cloud,Mist,Showers,Storm,Count};
 int target=Clear;
 uint32_t seed=732547;
 double hour=17.2,rain=0,water=0,cloud=0,mist=0,wind=0,next=240;
 bool automatic=true;
 static double follow(double a,double b,double rate,double dt){
  return a+std::clamp(b-a,-rate*dt,rate*dt);
 }
 double elevation()const{return 66.*std::sin((hour-6)*.2617993878);}
 double daylight()const{return std::clamp((elevation()+8.)/19.,0.,1.);}
 double night()const{return 1.-daylight();}
 const char* label()const{
  static constexpr const char* names[]={"Clear","Overcast","Mist","Rain","Squall"};
  return names[target];
 }
 void cycle(){target=(target+1)%Count;next=240;}
 void tick(double dt){
  hour=std::fmod(hour+dt/75.,24.);
  if(automatic&&(next-=dt)<=0){
   seed=seed*1664525u+1013904223u;
   constexpr int after[5][4]={{Cloud,Mist,Cloud,Showers},{Clear,Showers,Clear,Storm},{Clear,Cloud,Showers,Clear},{Storm,Cloud,Clear,Cloud},{Showers,Cloud,Showers,Mist}};
   target=after[target][seed>>30];next=125.+(seed%158);
  }
  const double toRain=target==Storm?1.:target==Showers?.52:0.;
  rain=follow(rain,toRain,.07,dt);
  cloud=follow(cloud,target==Clear?.07:target==Mist?.46:target==Cloud?.72:.95,.046,dt);
  wind=follow(wind,target==Storm?1.:.1+rain*.47,.08,dt);
  mist=follow(mist,target==Mist?.94:rain*.52+(.48*std::max(0.,1.-std::abs(hour-6.)/1.9)),.05,dt);
  water=std::clamp(water+dt*(rain*.060-(1.-rain)*(.003+.008*daylight())),0.,1.);
 }
};
}
