#pragma once
#include "County.h"
#include <cstdint>
namespace hc {
// Conservative horizontal frustum for component updates only. UE handles the full
// view, shadow and depth tests. Extra width covers pitch and camera motion.
inline bool candidate(Pt delta,Pt fwd,double radius,double tanHalf){
 if(delta.sq()<32*32)return true;
 const double ahead=delta.dot(fwd),lateral=std::abs(delta.x*fwd.z-delta.z*fwd.x);
 return ahead>-radius && lateral<=std::max(0.,ahead)*tanHalf+radius*(1+tanHalf);
}
struct Budget {
 double avg=16.67,cooldown=0;
 int percent=100,tier=2;
 static constexpr int floorRes[4]={55,65,80,95};
 static constexpr int ceiling[4]={76,86,100,100};
 void select(int t){tier=std::clamp(t,0,3);percent=ceiling[tier];cooldown=2;avg=16.67;}
 bool update(double dt){
  if(dt<=0||dt>.12)return false;
  avg+=.05*(dt*1000-avg);cooldown-=dt;
  if(cooldown>0)return false;
  int last=percent;
  if(avg>18.4)percent=std::max(floorRes[tier],percent-4);
  else if(avg<16.92)percent=std::min(ceiling[tier],percent+2);
  cooldown=1.25;return last!=percent;
 }
};
// Continuous, phase-preserving engine harmonics and filtered road noise.
struct Synth {
 double phase=0,noise=0,freq=45,gain=0,air=0,drizzle=0;
 unsigned seed=76319;
 void render(int16_t* out,int count,double speed,bool drive,bool wet,double rain=0,double wind=0,double rpm=0){
  double v=std::abs(speed);
  for(int i=0;i<count;i++){
   seed=1664525u*seed+1013904223u;
   noise+=.15*((double(seed)/2147483648.-1.)-noise);
   freq+=.002*((rpm>0?rpm/30.:48.+std::fmod(v,12.)*6+v*1.15)-freq);
   gain+=.002*((drive?.22:0.)-gain);
   phase+=6.283185307*freq/24000.;if(phase>=6.283185307)phase-=6.283185307;
   double tone=.52*std::sin(phase)+.23*std::sin(phase*2.)+.10*std::sin(phase*4.);
   double white=double(seed)/2147483648.-1.;
   air+=.012*(white-air);drizzle+=.001*(rain-drizzle);
   double ambient=drizzle*.051*(white-noise)+air*.33*wind;
   out[i]=int16_t(30000.*std::clamp(ambient+gain*(tone+noise*std::min(1.,v*.045)*(wet?1.15:.38)),-.96,.96));
  }
 }
};
}
namespace hc {
struct Capture {
 std::vector<double> ms;
 double fps=0,p50=0,p95=0,p99=0;
 bool recording=false;
 int frames=600,spikes=0;
 double low1=0,low01=0,worst=0;
 void begin(int count=600){frames=std::clamp(count,600,18000);ms.clear();ms.reserve(frames);recording=true;spikes=0;}
 bool add(double dt){
  if(!recording||dt<=0)return false;
  ms.push_back(dt*1000.);
  if(dt>1./30)++spikes;
  if(int(ms.size())<frames)return false;
  double sum=0;for(double t:ms)sum+=t;
  auto sorted=ms;std::sort(sorted.begin(),sorted.end());
  fps=1000.*frames/sum;p50=sorted[frames/2-1];p95=sorted[frames*95/100-1];p99=sorted[frames*99/100-1];
  auto tail=[&](int count){double seconds=0;for(int i=0;i<count;++i)seconds+=sorted[frames-i-1];return count*1000./seconds;};
  worst=sorted.back();low1=tail((frames+99)/100);low01=tail((frames+999)/1000);
  recording=false;return true;
 }
};
}
