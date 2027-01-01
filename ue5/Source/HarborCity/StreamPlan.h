#pragma once
#include "County.h"
namespace hc {
// 200 m cells, addressed directly. Order visible work before look-ahead. A
// cached square includes a 25 m margin before rebuilding the ordered list.
struct StreamPlan{
 std::unordered_map<int,int> grid;
 struct Ticket{int index;double priority;};
 std::vector<Ticket> queue;
 Pt last{1e7,1e7},aim{};
 double oldRange=-1;
 static int cell(double d){return int(std::floor(d/200));}
 void build(const std::vector<Asset>& data){
  grid.clear();oldRange=-1;queue.reserve(128);
  for(int i=0;i<int(data.size());++i)if(data[i].key[0]=='t'){
   auto p=data[i].center;grid[cell(p.x)*1000+cell(p.z)]=i;
  }
 }
 void prepare(const std::vector<Asset>& data,Pt p,Pt heading,double speed,double radius){
  Pt look=heading*std::clamp(speed*2.25+35.,-70.,193.);
  if(oldRange==radius&&(last-p).sq()<225&&(look-aim).sq()<900)return;
  last=p;aim=look;oldRange=radius;queue.clear();
  double margin=radius+310;
  for(int x=cell(p.x-margin);x<=cell(p.x+margin);++x)
   for(int z=cell(p.z-margin);z<=cell(p.z+margin);++z){
    auto it=grid.find(1000*x+z);if(it==grid.end())continue;
    int index=it->second;Pt d=data[index].center-p;
    if(d.sq()>margin*margin)continue;
    double score=d.sq()*.45+(d-look).sq()*.55;
    if(d.sq()>radius*radius)score+=1e6;
    queue.push_back({index,score});
   }
  std::sort(queue.begin(),queue.end(),[](auto a,auto b){return a.priority<b.priority;});
 }
};
}
