#include "../Source/HarborCity/StreamPlan.h"
#include "../Source/HarborCity/MeshView.h"
#include "../Source/HarborCity/Budget.h"
#include <fstream>
#include <cassert>
#include <iostream>
#include <chrono>
#include <set>
using namespace hc;
int main(){
 County g;std::ifstream in("Content/HarborData/City.tsv");std::ostringstream d;d<<in.rdbuf();assert(g.read(d.str()));
 StreamPlan planner;planner.build(g.assets);assert(planner.grid.size()==1725);
 std::ifstream pack("Content/HarborData/Meshes.hcb",std::ios::binary);
 size_t bytes=0;auto start=std::chrono::steady_clock::now();
 for(auto& a:g.assets){
  std::vector<uint8_t> b(a.size);assert(pack.read((char*)b.data(),b.size()));
  MeshView view;assert(view.open(b.data(),b.size()));bytes+=view.expanded.size();
  b.back()^=128;MeshView corrupt;assert(!corrupt.open(b.data(),b.size()));
 }
 assert(bytes==57652988);
 std::cout<<"decode and corruption checks ms "<<std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-start).count()<<"\n";
 std::vector<Pt> positions;
 for(int j=0;j<6600;++j)positions.push_back({450.-j*1.3,30.});
 auto begin=std::chrono::steady_clock::now();
 int full=0,focused=0;long scanned=0;
 for(auto p:positions)for(auto& a:g.assets)if(a.key[0]=='t'&&(a.center-p).sq()<=535*535)++full;
 auto split=std::chrono::steady_clock::now();
 for(auto p:positions){
  planner.prepare(g.assets,p,{-1,0},78,535);
  for(auto q:planner.queue){++scanned;if((g.assets[q.index].center-p).sq()<=535*535)++focused;}
 }
 auto end=std::chrono::steady_clock::now();assert(full==focused&&full>0);
 std::cout<<"6600 cell queries, full "<<g.assets.size()*positions.size()<<" planned "<<scanned<<" resident hits "<<full<<", ms full "<<std::chrono::duration<double,std::milli>(split-begin).count()<<" planned "<<std::chrono::duration<double,std::milli>(end-split).count()<<"\n";
 Capture c;c.begin(3000);for(int n=0;n<3000;++n)c.add(n<2997?.01:.05);
 assert(c.spikes==3&&std::abs(c.low01-20)<.01&&c.low1>c.low01&&c.worst==50);
}
