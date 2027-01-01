#include "../Source/HarborCity/SaveData.h"
#include <cassert>
#include <iostream>
#include <fstream>
using namespace hc;
double stop(County g,bool rain){
 g.enter();assert(g.ride==0);
 g.weather.automatic=false;g.weather.water=rain?1:0;g.weather.target=rain?Climate::Storm:Climate::Clear;
 g.weather.rain=rain?1:0;
 g.cars[0].speed=20;
 double start=g.pos().z;
 for(int i=0;i<250;i++)g.tick({0,0,true},1./60);
 assert(std::abs(g.cars[0].speed)<.01);return g.pos().z-start;
}
int main(){
 County c;std::ifstream file("Content/HarborData/City.tsv");std::ostringstream data;data<<file.rdbuf();assert(c.read(data.str()));
 auto dry=stop(c,false),rain=stop(c,true);assert(rain>dry&&dry>10);
 std::cout<<"20 m/s brake, dry "<<dry<<" m, saturated "<<rain<<" m\n";
 auto& w=c.weather;w.hour=12;assert(w.daylight()==1);w.hour=0;assert(w.night()==1);w.target=Climate::Storm;
 for(int i=0;i<3600;i++)w.tick(1./60);
 assert(w.water>.99&&w.rain>.99);w.target=Climate::Clear;w.automatic=false;
 for(int i=0;i<24000;++i)w.tick(1./60);
 assert(w.water<.01);
 auto state=Journal::pack(c,47);uint64_t serial=0;
 assert(Journal::load(c,state,serial));assert(Journal::pack(c,serial)==state);
 std::cout<<"PASS daylight, wetting, drying and saved weather\n";
}
