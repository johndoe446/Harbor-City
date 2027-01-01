#pragma once
#include "County.h"
#include <iomanip>
#include <locale>
#include <cstdint>
// Small two-generation journal. CRC detects accidental damage. No object or
// container layout is serialized. The fixed world always comes from City.tsv.
namespace hc {
inline uint32_t integrity(const std::string& bytes){
 uint32_t c=~0u;
 for(unsigned char b:bytes){
  c^=b;for(int i=0;i<8;++i)c=(c>>1)^((c&1)?0xedb88320u:0u);
 }
 return ~c;
}
struct Journal {
 static constexpr int version=4;
 static std::string pack(const County& g,uint64_t serial){
  std::ostringstream s;s.imbue(std::locale::classic());s<<std::setprecision(17);
  s<<version<<' '<<serial<<' '<<g.cash<<' '<<g.active<<' '<<g.ride<<' '<<g.together<<' '<<g.chapter<<' '<<g.side<<' '<<g.stage<<' '<<g.recovery<<' '<<g.timeLeft<<' '<<g.heat<<' '<<g.clock<<' '<<g.wet<<' '<<g.quality<<' '<<g.firstPerson<<'\n';
  for(auto& h:g.heroes)s<<h.p.x<<' '<<h.p.z<<' '<<h.yaw<<'\n';
  s<<g.cars.size()<<'\n';
  for(auto& c:g.cars)s<<c.p.x<<' '<<c.p.z<<' '<<c.yaw<<' '<<c.id<<' '<<c.cruise<<' '<<c.speed<<' '<<c.fuel<<'\n';
  const auto& w=g.weather;
  s<<w.target<<' '<<w.seed<<' '<<w.hour<<' '<<w.rain<<' '<<w.water<<' '<<w.cloud<<' '<<w.mist<<' '<<w.wind<<' '<<w.next<<' '<<w.automatic<<'\n';
  s<<g.cameraFov<<' '<<g.armScale<<' '<<g.audioGain<<' '<<g.cityGain<<' '<<g.reducedMotion<<' '<<g.adaptive<<'\n';
  g.ledger.write(s);
  for(auto& c:g.cars){s<<c.damage<<' '<<c.tune<<' '<<c.paint;for(int d:c.crush)s<<' '<<d;s<<'\n';}
  auto body=s.str();return "HARBOR "+std::to_string(integrity(body))+"\n"+body;
 }
 static bool load(County& g,const std::string& bytes,uint64_t& serial){
  if(bytes.empty()||bytes.size()>65536)return false;
  const auto cut=bytes.find('\n');if(cut>=32)return false;
  auto body=bytes.substr(cut+1);
  if(bytes.substr(0,cut)!="HARBOR "+std::to_string(integrity(body)))return false;
  std::istringstream s(body);s.imbue(std::locale::classic());
  int schema,count;uint64_t seq;County next=g;
  if(!(s>>schema>>seq>>next.cash>>next.active>>next.ride>>next.together>>next.chapter>>next.side>>next.stage>>next.recovery>>next.timeLeft>>next.heat>>next.clock>>next.wet>>next.quality>>next.firstPerson))return false;
  if(schema<1||schema>version||!seq||seq>1000000000000ULL||next.active<0||next.active>1||next.cash<0||next.cash>1000000000||
    next.chapter<0||next.chapter>g.storyCount||next.quality<0||next.quality>3||
    (next.side!=-1&&(next.side<g.storyCount||next.side>=int(g.jobs.size())))||
    next.stage<0||next.stage>=(next.job()?int(next.job()->steps.size()):1)||
    !(next.timeLeft>=0&&next.timeLeft<=86400&&next.heat>=0&&next.heat<=86400&&next.clock>=0&&next.clock<1e10))return false;
  auto valid=[](Pt p,double a){return std::abs(p.x)<=12000&&std::abs(p.z)<=6500&&std::abs(a)<1e10;};
  for(auto& h:next.heroes){
   if(!(s>>h.p.x>>h.p.z>>h.yaw)||!valid(h.p,h.yaw))return false;
   h.phase=0;h.moving=false;
  }
  if(!(s>>count)||count<g.baseCars||count>g.baseCars+32||next.ride< -1||next.ride>=count||next.recovery< -1||next.recovery>=count)return false;
  next.cars.resize(count);
  for(auto& c:next.cars){
   if(!(s>>c.p.x>>c.p.z>>c.yaw>>c.id>>c.cruise>>c.speed>>c.fuel)||!valid(c.p,c.yaw)||
     c.id<0||c.id>=int(g.models.size())||!(c.cruise>=0&&c.cruise<=90&&std::abs(c.speed)<=100&&c.fuel>=0&&c.fuel<=100))return false;
  }
  if(next.ride>=0&&((next.cars[next.ride].p-next.pos()).sq()>1||next.cars[next.ride].cruise!=0))return false;
  if(next.goal()&&next.goal()->kind=="recover"&&next.recovery<0)return false;
  auto& w=next.weather;w=Climate{};
  next.cameraFov=77;next.armScale=next.audioGain=next.cityGain=1;next.reducedMotion=false;next.adaptive=true;
  if(schema>=2){
   if(!(s>>w.target>>w.seed>>w.hour>>w.rain>>w.water>>w.cloud>>w.mist>>w.wind>>w.next>>w.automatic
        >>next.cameraFov>>next.armScale>>next.audioGain>>next.cityGain>>next.reducedMotion>>next.adaptive))return false;
   if(w.target<0||w.target>=Climate::Count||!(w.hour>=0&&w.hour<24&&w.next>=0&&w.next<=1000&&next.cameraFov>=55&&next.cameraFov<=105&&next.armScale>=.5&&next.armScale<=2))return false;
   for(double t:{w.rain,w.water,w.cloud,w.mist,w.wind,next.audioGain,next.cityGain})if(!(t>=0&&t<=1))return false;
  }else if(next.wet){w.target=Climate::Showers;w.rain=.52;w.water=1;}
  next.ledger=Ledger{};next.transmission=Transmission{};
  if(schema>=3&&!next.ledger.read(s))return false;
  for(auto& c:next.cars){
   c.damage=0;c.tune=c.paint=0;c.crush={};
   if(schema>=3&&(!(s>>c.damage>>c.tune>>c.paint)||!(c.damage>=0&&c.damage<=100)||c.tune<0||c.tune>3||c.paint<0||c.paint>5))return false;
   if(schema>=4)for(int& d:c.crush)if(!(s>>d)||d<0||d>100)return false;
  }
  s>>std::ws;if(!s.eof())return false;
  next.sweep=County::Corridor{};next.remain=0;next.radarCenter={1e6,1e6};next.toastTime=0;next.nearby.clear();next.stuck.clear();next.decisions.clear();
  g=std::move(next);serial=seq;return true;
 }
 static int newest(County& g,const std::string& a,const std::string& b,uint64_t& last){
  uint64_t one=0,two=0;
  County other=g;
  bool first=load(g,a,one),second=load(other,b,two);
  last=std::max(one,two);
  if(second&&two>one){g=std::move(other);return 1;}
  return first?0:-1;
 }
};
}
