#pragma once
#include "County.h"
#include <queue>
#include <map>
namespace hc {
// Shared endpoints form the routable network. A disconnected stop is reported
// as a bearing instead of drawing an invented route through water.
struct Navigator{
 struct Node{Pt p;std::vector<std::pair<int,double>> links;};
 std::vector<Node> nodes;
 std::vector<Pt> path;
 Pt source{1e6,1e6},destination{};
 void build(const std::vector<Road>& roads){
  nodes.clear();path.clear();source={1e6,1e6};
  std::map<std::pair<int,int>,int> byId;
  auto add=[&](Pt p){
   auto result=byId.emplace(std::make_pair(int(std::round(p.x*100)),int(std::round(p.z*100))),int(nodes.size()));
   if(result.second)nodes.push_back({p,{}});
   return result.first->second;
  };
  for(auto& r:roads){
   int a=add(r.a),b=add(r.b);double d=(r.b-r.a).length();
   if(a==b)continue;
   nodes[a].links.emplace_back(b,d);nodes[b].links.emplace_back(a,d);
  }
 }
 int nearest(Pt p)const{
  double distance=1e20;int id=-1;
  for(int i=0;i<int(nodes.size());++i){double d=(p-nodes[i].p).sq();if(d<distance){distance=d;id=i;}}
  return id;
 }
 void route(Pt from,Pt to){
  if((source-from).sq()<324&&(destination-to).sq()<.01)return;
  source=from;destination=to;path.clear();
  int start=nearest(from),end=nearest(to);if(start<0||end<0)return;
  std::vector<double> best(nodes.size(),1e20);
  std::vector<int> prev(nodes.size(),-1);
  using Entry=std::pair<double,int>;
  std::priority_queue<Entry,std::vector<Entry>,std::greater<Entry>> q;
  q.emplace(0,start);best[start]=0;
  while(!q.empty()){
   auto [cost,i]=q.top();q.pop();if(i==end)break;
   if(cost>best[i])continue;
   for(auto [j,w]:nodes[i].links)if(cost+w<best[j]){
    prev[j]=i;best[j]=cost+w;q.emplace(best[j],j);
   }
  }
  if(start!=end&&prev[end]<0)return;
  for(int i=end;i>=0;i=prev[i])path.push_back(nodes[i].p);
  std::reverse(path.begin(),path.end());
 }
};
}
