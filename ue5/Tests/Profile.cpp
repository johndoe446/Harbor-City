#include "../Source/HarborCity/County.h"
#include <fstream>
#include <iostream>
#include <chrono>
#include <iomanip>
using namespace hc;
using ClockHC=std::chrono::steady_clock;
int main(){
 std::ifstream file("Content/HarborData/City.tsv");
 std::ostringstream data;data<<file.rdbuf();County original;
 if(!original.read(data.str()))return 1;
 std::vector<double> sample;
 for(int j=0;j<11;j++){
  County c=original;c.enter();double hash=0;
  auto start=ClockHC::now();
  for(int i=0;i<3600;++i){
   c.tick({i<240?1.:0.,i>80&&i<160?.5:0.,i>=240},1./60);
   if(i%60==0){
    for(auto& q:c.cars)hash+=q.p.x+.71*q.p.z+q.speed;
    for(auto& q:c.people)hash+=q.p.x+.71*q.p.z+q.yaw;
   }
  }
  double ms=std::chrono::duration<double,std::milli>(ClockHC::now()-start).count();
  if(j)sample.push_back(ms);else std::cout<<"trajectory "<<std::fixed<<std::setprecision(7)<<hash<<std::endl;
 }
 std::sort(sample.begin(),sample.end());std::cout<<"3600 steps ms (min median max) "<<sample[0]<<" "<<(sample[4]+sample[5])*.5<<" "<<sample.back()<<std::endl;
}
