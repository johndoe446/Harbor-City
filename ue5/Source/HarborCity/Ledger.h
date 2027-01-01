#pragma once
#include <algorithm>
#include <cmath>
#include <string>
#include <array>
#include <sstream>
namespace hc {
// Per-save game-time accounting. No network, local clock or offline rewards.
struct Ledger {
 int stock=0,staff=0,price=8,level=0,till=0,reputation=0,found=0,completed=0;
 int deliveries=0,failures=0,wages=0,volume=0,flat=0,photos=0;
 double period=0,cast=-1,lastCatch=-120,trial=0,best=0;
 static bool pay(int& cash,int amount){
  if(amount<0||cash<amount)return false;
  cash-=amount;return true;
 }
 int capacity()const{return 32+level*16;}
 std::string trade(int action,int& cash){
  if(action==5){
   if(flat)return "Marina flat owned. Use Return home while on foot.";
   if(!pay(cash,2400))return "The Marina flat costs $2400";
   flat=1;return "Marina flat purchased";
  }
  if(action==0){
   if(level==3)return "Pier Pantry fully expanded";
   const int cost=level?level*800:600;
   if(!pay(cash,cost))return "Insufficient funds for Pier Pantry";
   if(!level)stock=20;
   ++level;return "Pier Pantry level "+std::to_string(level);
  }
  if(!level)return "Buy Pier Pantry first";
  if(action==1){
   if(stock+12>capacity())return "Need space for 12 units";
   if(!pay(cash,36))return "Restock costs $36";
   stock+=12;return "12 units delivered";
  }
  if(action==2){
   if(!staff&&!pay(cash,90))return "Hiring costs $90";
   staff=1-staff;return staff?"Clerk on shift, $18 per game hour":"Clerk off shift";
  }
  if(action==3){price=price==11?6:price+1;return "Unit price $"+std::to_string(price);}
  if(action!=4)return "Unavailable";
  int take=std::min(1000000000-cash,std::max(0,till-(staff?18:0)));
  cash+=take;till-=take;return "Collected $"+std::to_string(take);
 }
 void tick(double dt,double hour,double rain){
  if(!level)return;
  period+=dt;
  if(period<75)return;
  period-=75;
  if(hour<6||hour>=23)return;
  const int units=std::min(stock,std::max(1,level+3+(staff?5:0)+(hour>=16&&hour<20?3:0)
     +(reputation>=8?1:0)-(price-8)-int(3*rain)));
  int sales=units*price;
  if(staff&&till+sales<18){staff=0;return;}
  stock-=units;volume=std::min(10000000,volume+units);
  till=std::min(10000000,till+sales-(staff?18:0)-std::min(sales,2*level));
  if(staff){wages=std::min(10000000,wages+18);till=std::max(till,0);}
 }
 void write(std::ostream& s)const{
  s<<stock<<' '<<staff<<' '<<price<<' '<<level<<' '<<till<<' '<<reputation<<' '<<found<<' '<<completed<<' '
   <<deliveries<<' '<<failures<<' '<<wages<<' '<<volume<<' '<<flat<<' '<<photos<<' '<<period<<' '<<cast<<' '<<lastCatch<<' '<<trial<<' '<<best<<'\n';
 }
 bool read(std::istream& s){
  if(!(s>>stock>>staff>>price>>level>>till>>reputation>>found>>completed>>deliveries>>failures>>wages>>volume>>flat>>photos
    >>period>>cast>>lastCatch>>trial>>best))return false;
  for(int a:{stock,staff,level,till,reputation,found,completed,deliveries,failures,wages,volume,flat,photos})if(a<0||a>10000000)return false;
  return level<=3&&staff<=1&&flat<=1&&price>=6&&price<=11&&stock<=capacity()&&found<4096&&completed<16384&&period>=0&&period<75
      &&cast>=-1&&cast<1e10&&lastCatch>=-120&&lastCatch<1e10&&trial>=0&&trial<1e10&&best>=0&&best<=200;
 }
};
struct Transmission {
 int gear=1;double rpm=800,steer=0,shift=0;
 double update(double v,double throttle,double dt){
  double speed=std::abs(v);
  constexpr double ratio[]={3.85,2.39,1.62,1.19,.92,.72};
  double rev=std::max(810.,speed*ratio[gear-1]*102.);
  shift=std::max(0.,shift-dt);
  if(shift<=0){
   if(rev>5850&&gear<6){++gear;shift=.18;}
   else if(rev<2050&&gear>1){--gear;shift=.12;}
  }
  rpm+=(std::clamp(rev+std::abs(throttle)*480.,800.,7200.)-rpm)*std::min(1.,dt*11.);
  const double x=(rpm-3900.)/3900.;
  return (1.-.23*x*x)*(shift>0?.38:1.);
 }
};
}
