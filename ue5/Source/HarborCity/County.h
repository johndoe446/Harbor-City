#pragma once
#include <algorithm>
#include "Climate.h"
#include "Damage.h"
#include "Ledger.h"
#include "Street.h"
#include "Signals.h"
#include <cmath>
#include <cstdlib>
#include <sstream>
#include <vector>
#include <string>
#include <unordered_map>

// The same fixed-step game runs in the Unreal actor and the standalone tests.
// Coordinates are east and north in metres, angles clockwise from north.
namespace hc {
struct Pt {
 double x=0,z=0;
 Pt operator+(Pt q) const{return {x+q.x,z+q.z};}
 Pt operator-(Pt q) const{return {x-q.x,z-q.z};}
 Pt operator*(double t) const{return {x*t,z*t};}
 double dot(Pt q) const{return x*q.x+z*q.z;}
 double sq() const{return x*x+z*z;}
 double length() const{return std::sqrt(sq());}
};
inline Pt forward(double a){return {std::sin(a),std::cos(a)};}
inline Pt right(double a){return {std::cos(a),-std::sin(a)};}
struct Box {Pt p;double w,h;bool contains(Pt t,double r) const{return std::abs(t.x-p.x)<w+r&&std::abs(t.z-p.z)<h+r;}};
struct Road {
 Pt a,b;double width;
 double distanceSq(Pt p) const{
  Pt d=b-a;
  return (p-a-d*std::clamp((p-a).dot(d)/std::max(.0001,d.sq()),0.,1.)).sq();
 }
};
struct Cell{std::vector<int> land,blocks,roads;};
struct Asset {std::string key;int start,size;Pt center;};
struct Model {std::string name; double mass,hp,top,accel,grip,len,width,height;};
struct Car{Pt p;double yaw;int id;double cruise;double speed=0,fuel=100,damage=0;int tune=0,paint=0;ImpactZones crush{};};
struct Person{Pt p;double yaw=0,speed=0,phase=0;bool moving=false;};
struct Step{Pt p;std::string kind;int heat,seconds;std::string text,dialog;};
struct Job{std::string name;int reward;std::vector<Step> steps;};
struct Input{double go=0,turn=0;bool boost=false;};
struct County {
 std::vector<Asset> assets;
 std::vector<Prop> props;
 std::vector<Model> models;
 std::vector<Box> land,blocks;
 std::vector<Road> roads;
 std::unordered_map<int,Cell> grid;
 std::vector<Person> heroes,people;
 std::vector<Car> cars;
 std::vector<Pt> stations;
 std::vector<std::string> names;
 std::vector<Job> jobs;
 int active=0,ride=-1,chapter=0,side=-1,stage=0,cash=350,storyCount=0,recovery=-1;
 Ledger ledger;Transmission transmission;
 inline static constexpr Pt cards[]={{200,-40},{-40,40},{275,105},{305,-200},{-420,30},{-386,145},{-70,-365},{-190,340},{160,410},{535,160},{570,75},{535,-125}};
 Climate weather;double cameraFov=77,armScale=1,audioGain=1,cityGain=1;bool reducedMotion=false,adaptive=true;
 int baseCars=0,quality=2;bool firstPerson=false;
 bool together=true,wet=false;
 double timeLeft=0,heat=0,toastTime=0,clock=0;
 std::string toast;
 static int block(double a){return (int)std::floor(a/100);}
 void index(Pt p,double w,double h,int id,int kind){
  for(int x=block(p.x-w-4);x<=block(p.x+w+4);++x)
   for(int z=block(p.z-h-4);z<=block(p.z+h+4);++z){
    Cell& c=grid[x*10000+z];
    (kind==1?c.blocks:kind==2?c.roads:c.land).push_back(id);
   }
 }
 const Cell& cell(Pt p)const{
  static const Cell empty;
  auto it=grid.find(block(p.x)*10000+block(p.z));return it==grid.end()?empty:it->second;
 }
 bool read(const std::string& data){
  if(!assets.empty()||data.empty()||data.size()>8388608)return false;
  std::istringstream input(data);std::string row;
  while(std::getline(input,row)){
   std::istringstream fields(row);std::string f[12],v;int n=0;
   while(n<12&&std::getline(fields,v,'\t'))f[n++]=v;
   auto num=[&](int i){return std::strtod(f[i].c_str(),nullptr);};
   auto val=[&](int i){return std::atoi(f[i].c_str());};
   const auto& k=f[0];Pt p{num(1),num(2)};
   if(k=="mesh"){
    if(n!=6||f[1].empty()||val(2)<0||val(3)<=0||val(3)>16777216||
      !(std::abs(num(4))<20000&&std::abs(num(5))<20000))return false;
    assets.push_back({f[1],val(2),val(3),{num(4),num(5)}});
   }else if(k!="spec"&&k!="job"&&!(std::abs(p.x)<20000&&std::abs(p.z)<20000))return false;
   if((k=="box"||k=="land")&&!(n==5&&num(3)>0&&num(3)<10000&&num(4)>0&&num(4)<10000))return false;
   if(k=="road"&&!(n==6&&std::abs(num(3))<20000&&std::abs(num(4))<20000&&num(5)>0&&num(5)<200))return false;
   if(k=="spec"&&!(n==11&&val(1)==int(models.size())&&num(3)>0&&num(5)>0&&num(8)>0&&num(9)>0))return false;
   if(k=="prop"){
    if(n!=8||!(num(6)>0&&num(6)<3&&num(7)>0&&num(7)<3&&std::abs(num(3))<1)||val(4)<0||val(4)>7||val(5)<0||val(5)>3)return false;
    props.push_back({p.x,p.z,num(3),val(4),val(5),num(6),num(7)});
    index(p,num(6),num(7),int(blocks.size()),1);blocks.push_back({p,num(6),num(7)});
   }
   if(k=="hero"){heroes.push_back({p});names.push_back(f[3]);}
   if(k=="car")cars.push_back({p,num(3),val(4),num(5)});
   if(k=="npc")people.push_back({p,num(3),num(4)});
   if(k=="spec")models.push_back({f[2],num(3),num(4),num(5),num(6),num(7),num(8),num(9),num(10)});
   if(k=="gas")stations.push_back(p);
   if(k=="box"||k=="land"){
    auto& dest=k=="box"?blocks:land;index(p,num(3),num(4),(int)dest.size(),k=="box"?1:0);
    dest.push_back({p,num(3),num(4)});
   }
   if(k=="road"){
    Pt b{num(3),num(4)},d=b-p;
    index((p+b)*.5,std::abs(d.x)*.5+num(5),std::abs(d.z)*.5+num(5),(int)roads.size(),2);
    roads.push_back({p,b,num(5)});
   }
   if(k=="job"){jobs.push_back({f[1],val(2),{}});if(!val(3))++storyCount;}
   if(k=="step"&&!jobs.empty())jobs.back().steps.push_back({p,f[3],val(4),val(5),f[6],f[7]});
  }
  for(auto& h:people)if(!(std::abs(h.yaw)<1000&&h.speed>=0&&h.speed<20))return false;
  for(auto& c:cars)if(!(std::abs(c.yaw)<1000&&c.cruise>=0&&c.cruise<=22))return false;
  baseCars=int(cars.size());
  for(auto& c:cars)if(c.id<0||c.id>=(int)models.size())return false;
  for(auto& j:jobs)if(j.steps.empty())return false;
  return heroes.size()==2&&names.size()==2&&models.size()==150&&storyCount==33&&jobs.size()==47&&!cars.empty()&&!assets.empty();
 }
 bool road(Pt p)const{
  for(int i:cell(p).roads){const Road& r=roads[i];if(r.distanceSq(p)<.25*r.width*r.width)return true;}return false;
 }
 bool wall(Pt p,double r)const{
  for(int i:cell(p).blocks)if(blocks[i].contains(p,r))return true;
  return false;
 }
 bool blocked(Pt p,double r)const{
  if(wall(p,r))return true;
  if(std::abs(p.x)<270&&std::abs(p.z)<263)return false;
  for(int i:cell(p).land)if(land[i].contains(p,.02))return false;
  return !road(p);
 }
 bool hitsCar(Pt p,double radius,int ignore=-1)const{
  for(int i=0;i<(int)cars.size();++i){
   const auto& c=cars[i];Pt d=p-c.p;
   if(i==ignore||d.sq()>49)continue;
   const auto& m=models[c.id];
   if(std::abs(d.dot(forward(c.yaw)))<m.len*.5+radius&&std::abs(d.dot(right(c.yaw)))<m.width*.5+radius)return true;
  }
  return false;
 }
 Person& player(){return heroes[active];}
 Pt pos()const{return heroes[active].p;}
 void say(std::string msg,double seconds=3){toast=msg;toastTime=seconds;}
 void link(){
  auto& h=heroes[1-active];h.moving=false;
  for(Pt d:{right(player().yaw)*-2.5,right(player().yaw)*2.5,forward(player().yaw)*-3.6,forward(player().yaw)*3.6}){
   Pt t=pos()+d;if(!blocked(t,.34)&&!hitsCar(t,.33)){h.p=t;return;}
  }
 }
 void party(){if(ride>=0){say("Exit the vehicle to split up or regroup");return;}together=!together;if(together)link();}
 void swap(){
  if(ride>=0&&!together){say("Exit before switching in solo mode");return;}
  player().speed=0;player().moving=false;active=1-active;
  if(ride>=0){player().p=cars[ride].p;player().yaw=cars[ride].yaw;}
 }
 void garage(int item){
  if(ride<0||std::abs(cars[ride].speed)>1){say("Park in a vehicle first");return;}
  auto& c=cars[ride];
  if(item==0){
   int cost=int(std::ceil(c.damage*2));
   if(!Ledger::pay(cash,cost)){say("Insufficient funds");return;}
   c.damage=0;c.crush={};say("Repairs $"+std::to_string(cost));
  }else if(item==1){
   if(c.tune>=3){say("Engine at maximum level");return;}
   if(!Ledger::pay(cash,175*(1+c.tune))){say("Insufficient funds");return;}
   c.tune++;say("Engine upgrade fitted");
  }else if(item==2){c.paint=(c.paint+1)%6;say("Paint finish changed");}
  else if(c.fuel<1){c.fuel=3;say("Emergency fuel supplied");}
  else say("Emergency supply only for an empty tank");
 }
 void home(){
  if(!ledger.flat){say("Buy the Marina flat first");return;}
  if(ride>=0||stage||heat>0||side>=0){say("Return home on foot between jobs");return;}
  for(Pt p: {Pt{208,47},Pt{205,48},Pt{204,40},Pt{200,40},Pt{202,45}}){
   if(!blocked(p,.4)&&!hitsCar(p,.5)){player().p=p;if(together)link();remain=0;say("Marina flat");return;}
  }
  say("Driveway blocked");
 }
 void checkCards(){
  if(ledger.found==4095)return;
  for(int i=0;i<12;i++)if(!(ledger.found&(1<<i))&&(cards[i]-pos()).sq()<64){
   ledger.found|=1<<i;ledger.reputation=std::min(10000,ledger.reputation+1);
   cash=std::min(1000000000,cash+(ledger.found==4095?535:35));
   say(ledger.found==4095?"Coast collection complete +$535":"Postcard found +$35");
  }
 }
 void enter(){
  remain=0;sweep.frames=0;transmission=Transmission{};
  if(ride>=0){
   auto& c=cars[ride];if(std::abs(c.speed)>2){say("Brake to exit");return;}
   for(double s:{-1.,1.}){
    Pt t=c.p+right(c.yaw)*(s*(models[c.id].width*.5+.81));
    if(!blocked(t,.32)&&!hitsCar(t,.32)){
     player().speed=0;player().p=t;c.speed=0;ride=-1;
     if(together){heroes[1-active].p=t;link();}
     return;
    }
   }
   say("Move to an open area");return;
  }
  double best=5.5;
  for(int i=0;i<(int)cars.size();++i){
   double d=(pos()-cars[i].p).length();
   if(d<best&&std::abs(cars[i].speed)<2){best=d;ride=i;}
  }
  if(ride<0){say("Get closer to a stopped car");return;}
  cars[ride].cruise=0;player().p=cars[ride].p;player().yaw=cars[ride].yaw;player().speed=0;player().moving=false;
  if(together)heroes[1-active]=player();
 }
 const Job* job()const{return side>=0?&jobs[side]:chapter<storyCount?&jobs[chapter]:nullptr;}
 const Step* goal()const{return job()?&job()->steps[stage]:nullptr;}
 void resetRoute(){ledger.cast=-1;ledger.trial=0;stage=0;timeLeft=0;heat=0;recovery=-1;}
 void cycle(){
  if(side<0&&stage){say("Finish the active chapter first");return;}
  side=side<0?storyCount:side+1;if(side>=(int)jobs.size())side=-1;
  resetRoute();say(side<0?"Story route":job()->name);
 }
 void prepare(){
  auto* g=goal();if(!g)return;
  if(side==storyCount+2){
   if(stage==1){ledger.trial=clock;timeLeft=62;}
  }else timeLeft=g->seconds;
  if(g->kind=="escape")heat=std::max(heat,5.+3*g->heat);
  if(g->kind=="recover"){
   // Prefer a stopped vehicle already at the marker. Otherwise find a
   // road footprint with room to enter, accelerate and exit.
   recovery=-1;
   for(int i=0;i<int(cars.size());++i)if(cars[i].cruise==0&&std::abs(cars[i].speed)<1&&(cars[i].p-g->p).sq()<36){recovery=i;break;}
   for(int r=0;r<=10&&recovery<0;r+=2)for(int j=0;j<12&&recovery<0;++j){
    Pt t=g->p+forward(j*0.5235987756)*r;
    if((pos()-t).sq()<9)continue;
    for(double a:{0.,1.57079632679}){
     bool clear=true;
     for(double offset:{-2.,0.,2.}){
      Pt u=t+forward(a)*offset;
      if(blocked(u,1.1)||hitsCar(u,1.1)){clear=false;break;}
     }
     if(clear&&cars.size()<size_t(baseCars+32)){recovery=(int)cars.size();cars.push_back({t,a,1,0});remain=0;break;}
    }
   }
   if(recovery<0){resetRoute();say("Clear the pickup area and retry the job.");}
  }
 }
 void interact(){
  if(ride>=0&&cars[ride].fuel<99.99&&(!goal()||(goal()->p-pos()).sq()>144))for(Pt t:stations)if((t-pos()).length()<14){
   auto& c=cars[ride];int price=(int)std::ceil((100-c.fuel)*.56);
   if(cash<price||std::abs(c.speed)>2){say("Stop and check your balance");return;}
   cash-=price;c.fuel=100;say("Tank filled");return;
  }
  auto* g=goal();if(!g)return;
  if((g->p-pos()).length()>12){say("Move within 12 m of the marker");return;}
  if(side>=storyCount){
   int type=side-storyCount;
   if((type==0||type==2||type==3||type==5||type==12)&&ride<0){say("Bring a vehicle");return;}
   if(type==0&&std::abs(cars[ride].speed)>1){say("Stop for your passenger");return;}
   if(type==2&&stage==2){double t=clock-ledger.trial;if(t>0&&(ledger.best==0||t<ledger.best))ledger.best=t;}
   if(type==6){
    if(ride>=0||!firstPerson){say("Frame this stop on foot in first person (V)");return;}
    ledger.photos=std::min(10000000,ledger.photos+1);
   }
   if(type==8){
    if(ride>=0){say("Cast from shore on foot");return;}
    if(clock-ledger.lastCatch<25){say("Try another job while the fish return");return;}
    if(ledger.cast<0){ledger.cast=clock;say("Line cast. Press Use again on BITE.");return;}
    double elapsed=clock-ledger.cast;
    if(elapsed<1.6||elapsed>3.1){ledger.cast=-1;say("Missed. Cast again.");return;}
    ledger.lastCatch=clock;ledger.cast=-1;
   }
  }
  if(g->kind=="drive"&&ride<0){say("Get in a vehicle");return;}
  if(g->kind=="pickup"&&ride>=0){say("Collect this on foot");return;}
  if(g->kind=="recover"&&ride!=recovery){say("Enter the marked car");return;}
  if(recovery>=0&&g->kind=="drive"&&ride!=recovery){say("Deliver the recovered vehicle");return;}
  if(g->kind=="duo"&&!together){say("Regroup with G");return;}
  if(g->kind=="escape"&&heat>0){say("Wait for the search to clear");return;}
  if(g->heat&&g->kind!="escape")heat=5+g->heat*3;
  say(g->dialog.empty()?"Checkpoint reached":g->dialog,g->dialog.empty()?2:8);
  if(++stage>=(int)job()->steps.size()){
   int payout=job()->reward;
   if(side>=0){
    int bit=1<<(side-storyCount);
    if(!(ledger.completed&bit))payout+=75;
    ledger.completed|=bit;
    if(side==storyCount+11&&ledger.level)ledger.stock=std::min(ledger.capacity(),ledger.stock+8);
   }
   ledger.deliveries=std::min(10000000,ledger.deliveries+1);
   ledger.reputation=std::min(10000,ledger.reputation+2);
   cash=std::min(1000000000,cash+payout);say(job()->name+" complete   +$"+std::to_string(payout),5);
   if(side<0)++chapter;else side=-1;resetRoute();
  }else prepare();
 }
 // Swept corridor includes 0.2 s of relative travel plus both body radii.
 // Kept separate from traffic so on-foot and nearby vehicles stay unchanged.
 struct Corridor{std::vector<int> cars,people;int ride=-1,frames=0;Pt origin;size_t count=0;};
 Corridor sweep;
 void refreshDrive(){
  if(sweep.ride==ride&&sweep.count==cars.size()&&sweep.frames-->0&&(sweep.origin-pos()).sq()<324)return;
  sweep.ride=ride;sweep.count=cars.size();sweep.frames=11;sweep.origin=pos();
  sweep.cars.clear();sweep.people.clear();
  for(int i=0;i<int(cars.size());++i)if(i!=ride&&(cars[i].p-pos()).sq()<36*36)sweep.cars.push_back(i);
  for(int i=0;i<int(people.size());++i)if((people[i].p-pos()).sq()<27*27)sweep.people.push_back(i);
 }
 void drive(const Input& in,double dt){
  refreshDrive();
  auto& c=cars[ride];const Model& m=models[c.id];
  double grip=m.grip*(1.-weather.water*(.26+.13*std::clamp((std::abs(c.speed)-25.)/24.,0.,1.)))*(road(c.p)?1:.76)*(1.-.004*std::max(c.crush[2],c.crush[3]));
  double torque=transmission.update(c.speed,in.go,dt)*(1.+.09*c.tune)*(1.-c.damage*.007);
  double acc=in.go*c.speed<0?10.*grip:std::min(m.accel,m.hp*630./(m.mass*std::max(std::abs(c.speed),3.)))*torque;
  double decel=(.53+.002*c.speed*c.speed+(in.boost?9*grip:0))*dt;
  const double previousSpeed=c.speed;
  const bool opposing=in.go*previousSpeed<0;
  if((c.fuel>0&&c.damage<96)||opposing)c.speed+=in.go*std::min(acc,10*grip)*dt;
  if(opposing&&previousSpeed*c.speed<=0)c.speed=0;
  c.speed=std::clamp(std::copysign(std::max(0.,std::abs(c.speed)-decel),c.speed),-10.,m.top*(1.-.0048*c.damage));
  double steer=std::clamp(c.speed*.54/(.61*m.len),-1.6,1.6);
  transmission.steer=Climate::follow(transmission.steer,in.turn,5.,dt);
  double yaw=c.yaw+dt*(transmission.steer+(c.crush[2]-c.crush[3])*.0017)*steer*grip/(1+.00135*c.speed*c.speed);
  Pt next=c.p+forward(yaw)*(c.speed*dt);
  bool hit=false;int other=-1;
  for(double off:{-.31,0.,.31}){
   Pt t=next+forward(yaw)*(m.len*off);double r=.48*m.width;
   if(blocked(t,r)||(!together&&(heroes[1-active].p-t).sq()<(r+.32)*(r+.32))){hit=true;break;}
   for(int j:sweep.cars){auto& o=cars[j];auto d=t-o.p;const auto& om=models[o.id];if(std::abs(d.dot(forward(o.yaw)))<om.len*.5+r&&std::abs(d.dot(right(o.yaw)))<om.width*.5+r){hit=true;other=j;break;}}
   if(hit)break;
   for(int j:sweep.people)if((people[j].p-t).sq()<(r+.3)*(r+.3)){hit=true;break;}
  }
  if(hit){
   Pt n=forward(yaw)*(c.speed>=0?1.:-1.);Pt velocity=forward(yaw)*c.speed;
   if(other>=0){
    auto& o=cars[other];auto d=o.p-c.p;if(d.length()>.001)n=d*(1./d.length());
    double severity=std::max(0.,(velocity-forward(o.yaw)*o.speed).dot(n));
    impactDamage(c.damage,c.crush,impactZone(n.dot(right(yaw)),n.dot(forward(yaw)),m.width,m.len),severity);
    const auto& om=models[o.id];
    impactDamage(o.damage,o.crush,impactZone(-n.dot(right(o.yaw)),-n.dot(forward(o.yaw)),om.width,om.len),severity*.82);o.speed*=.3;
   }else impactDamage(c.damage,c.crush,c.speed>=0?0:1,std::abs(c.speed));
   c.speed*=-.15;
  }else{c.p=next;c.yaw=yaw;c.fuel=std::max(0.,c.fuel-std::abs(c.speed)*dt*.003);}
  player().p=c.p;player().yaw=c.yaw;
  if(together)heroes[1-active]=player();
 }
 void walk(Person& h,double speed,double dt){
  if(speed==0){h.moving=false;return;}
  Pt d=forward(h.yaw)*(speed*dt);Pt prev=h.p;
  for(Pt shift:{Pt{d.x,0},Pt{0,d.z}}){
   Pt t=h.p+shift;if(!blocked(t,.33)&&!hitsCar(t,.33))h.p=t;
  }
  double travel=(prev-h.p).length();h.moving=travel>.00001;h.phase+=travel*.56;
 }
 // 0.6 s at 60 Hz. Padded candidate lists include speed and the longest probe.
 // Use exact tests in the inner loop. No LOD in the contact response.
 struct Proximity {std::vector<int> cars,people;};
 std::vector<Proximity> nearby;
 std::vector<int> liveCars,livePeople;
 Pt lastCenter;
 int remain=0;
 std::vector<double> stuck;
 struct TrafficPlan {double limit=0;int frames=0;bool red=false;};
 std::vector<TrafficPlan> decisions;
 std::vector<int> radar;
 Pt radarCenter{1e6,1e6};
 void refreshRadar(){
  if((radarCenter-pos()).sq()<625)return;
  radarCenter=pos();radar.clear();
  for(int k=0;k<(int)roads.size();++k)if(roads[k].distanceSq(pos())<300*300)radar.push_back(k);
 }
 void rebuild(){
  remain=36;lastCenter=pos();liveCars.clear();livePeople.clear();
  nearby.resize(cars.size()+people.size());stuck.resize(cars.size());decisions.resize(cars.size());
  for(int i=0;i<(int)cars.size();++i){
   if(cars[i].cruise>0&&(cars[i].p-pos()).sq()<297*297)liveCars.push_back(i);
  }
  for(int i=0;i<(int)people.size();++i)if((people[i].p-pos()).sq()<150*150)livePeople.push_back(i);
  auto scan=[&](int k,Pt p,bool traffic){
   auto& area=nearby[k];area.cars.clear();area.people.clear();
   for(int j=0;j<(int)cars.size();++j){
    double gap=(j==ride?72.:39.);
    if(j!=k&&(cars[j].p-p).sq()<gap*gap)area.cars.push_back(j);
   }
   if(traffic)for(int j=0;j<(int)people.size();++j)if((people[j].p-p).sq()<24*24)area.people.push_back(j);
  };
  for(int i:liveCars)scan(i,cars[i].p,true);
  for(int i:livePeople)scan(int(cars.size())+i,people[i].p,false);
 }
 template<class Group> bool closeCar(Pt probe,double radius,const Group& list)const{
  for(int j:list.cars){
   const auto& c=cars[j];Pt d=probe-c.p;if(d.sq()>49)continue;
   auto& m=models[c.id];
   if(std::abs(d.dot(forward(c.yaw)))<m.len*.5+radius&&std::abs(d.dot(right(c.yaw)))<m.width*.5+radius)return true;
  }
  return false;
 }
 void tick(Input in,double dt){
  if(!std::isfinite(in.go)||!std::isfinite(in.turn)||!(dt>0&&dt<=.05))return;
  in.go=std::clamp(in.go,-1.,1.);in.turn=std::clamp(in.turn,-1.,1.);
  if(ledger.cast>=0&&clock-ledger.cast>3.1){ledger.cast=-1;say("The fish got away");}
  ledger.tick(dt,weather.hour,weather.rain);
  weather.tick(dt);wet=weather.water>.3;
  clock+=dt;toastTime-=dt;heat=std::max(0.,heat-dt);
  if(timeLeft>0&&(timeLeft-=dt)<=0){ledger.failures=std::min(10000000,ledger.failures+1);resetRoute();say("Time expired. Restart at the contact.");}
  if(ride>=0)drive(in,dt);
  else{
   auto& actor=player();double target=in.go*(in.boost?6.8:3.4);
   double limit=dt*(target*actor.speed<=0?32.:21.);
   actor.speed+=std::clamp(target-actor.speed,-limit,limit);
   actor.yaw+=in.turn*dt*(2.2-.06*std::abs(actor.speed));walk(actor,actor.speed,dt);
   if(together){
    auto& h=heroes[1-active];Pt d=pos()-h.p;h.moving=false;
    if(d.length()>24)link();
    else if(d.length()>2.1){h.yaw=std::atan2(d.x,d.z);walk(h,std::min(8.,d.length()*1.6),dt);}
   }
  }
  checkCards();
  if(--remain<=0||(lastCenter-pos()).sq()>19*19||nearby.size()!=cars.size()+people.size())rebuild();
  for(int i:liveCars){
   Car& c=cars[i];if(c.cruise<=0||(c.p-pos()).sq()>260*260)continue;
   auto heading=forward(c.yaw);Pt probe=c.p+heading*(models[c.id].len*.52+2);
   auto& plan=decisions[i];
   const double proximity=(c.p-pos()).sq();
   const int step=proximity<45*45?1:proximity<130*130?3:6;
   // Keep emergency collision tests on every tick. Plan signal approach, lane
   // following and curb turns at 10, 20 or 60 Hz according to relevance.
   bool stop=(probe-pos()).sq()<8||closeCar(probe,1.4,nearby[i]);
   for(int j:nearby[i].people)if((people[j].p-probe).sq()<6){stop=true;break;}
   if(plan.frames--<=0||step==1){
    if(blocked(probe,1)||!road(probe)){c.yaw=std::remainder(c.yaw+3.141592653589793,6.283185307179586);c.speed=0;plan.frames=0;continue;}
    double limit=c.cruise*(1.-weather.rain*.28-weather.mist*.16);
    auto signal=Signal::ahead(c.p.x,c.p.z,heading.x,heading.z,clock);
    plan.red=signal.red;limit=signal.limit(limit);
    if(signal.red&&signal.gap<.25){limit=0;c.speed=0;}
    for(int j:nearby[i].cars){
     auto diff=cars[j].p-c.p;
     double gap=diff.dot(heading)-.5*(models[c.id].len+models[cars[j].id].len);
     if(gap<0||gap>22||std::abs(diff.x*heading.z-diff.z*heading.x)>2.)continue;
     double lead=std::max(0.,cars[j].speed*forward(cars[j].yaw).dot(heading));
     limit=std::min(limit,std::max(0.,lead+.74*(gap-3.2)));
    }
    plan.limit=limit;plan.frames=step-1;
   }
   double trafficMax=c.damage>=96?0:plan.limit*(1.-c.damage*.006);
   if(stop&&!plan.red)stuck[i]+=dt;else stuck[i]=0;
   if(stuck[i]>6.+(i%5)){
    for(double sign:{1.,-1.}){
     double turn=c.yaw+sign*1.57079632679;Pt exit=c.p+forward(turn)*5;
     if(!blocked(exit,1.2)&&road(exit)&&!hitsCar(exit,1.3,i)){c.yaw=turn;plan.frames=0;break;}
    }
    stuck[i]=0;
   }
   c.speed=stop?0:Climate::follow(c.speed,trafficMax,c.speed>trafficMax?4.8:3.,dt);
   c.p=c.p+heading*(dt*c.speed);
  }
  for(int j:livePeople){
   auto& h=people[j];if((h.p-pos()).sq()>=125*125)continue;
   Pt t=h.p+forward(h.yaw)*(.7+dt*h.speed);
   if(blocked(t,.31)||closeCar(t,1,nearby[cars.size()+j])||(t-pos()).sq()<1.6){h.yaw+=2.36;h.moving=false;}
   else{h.p=h.p+forward(h.yaw)*(dt*h.speed*(1.+.25*weather.rain));h.moving=true;h.phase+=dt*h.speed*(1.+.25*weather.rain)*.55;}
  }
 }
};
}
