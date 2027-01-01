#include "../Source/HarborCity/Budget.h"
#include "../Source/HarborCity/MeshView.h"
#include <iostream>
#include <sstream>
#include <cassert>
#include <fstream>
#include <set>
#include <iomanip>
using namespace hc;
int main(int argc,char** argv){
 std::ifstream file("Content/HarborData/City.tsv");
 std::ostringstream bytes;bytes<<file.rdbuf();County game;assert(game.read(bytes.str()));
 std::ifstream input("Content/HarborData/Meshes.hcb",std::ios::binary);
 std::ifstream old;
 if(argc>1)old.open(argv[1],std::ios::binary);
 int64_t indexTotal=0,compact=0,proxySaved=0,levels=0,quantized=0;
 double error=0;std::unordered_map<std::string,int> faces;
 for(const auto& item:game.assets){
  std::vector<uint8_t> data(item.size);input.read((char*)data.data(),item.size);assert(input);
  MeshView view;assert(view.open(data.data(),data.size()));faces[item.key]=view.total/3;
  indexTotal+=view.total;compact+=view.n;quantized+=view.quantized;
  if(view.proxy){proxySaved+=view.total-view.proxy;levels++;}
  if(argc>1){
   std::vector<uint8_t> raw(20*view.total);old.read((char*)raw.data(),raw.size());assert(old);
   for(uint32_t i=0;i<view.total;i++){
    float xyz[3],truth[3];auto* a=view.read(view.index(i),xyz);auto* b=raw.data()+20*i;
    std::memcpy(truth,b,12);
    for(int k=0;k<3;k++)error=std::max(error,std::abs(double(truth[k]-xyz[k])));
    assert(!std::memcmp(a,b+12,4)&&a[7]==b[19]);
    for(int k=4;k<=6;k++)assert(a[k]<=b[12+k]&&a[k]>=b[12+k]*.88-.51);
   }
  }
 }
 if(argc>1){assert(old.peek()==EOF);assert(error<.251);std::cout<<"max axis deviation cm "<<error<<"\n";}
 std::cout<<"v17 expanded vertices "<<indexTotal<<" v18 indexed vertices "<<compact<<" quantized assets "<<quantized<<" reduced tiles "<<levels<<" far triangles pruned if all proxies selected "<<proxySaved/3<<"\n";
 // Count actual mesh records selected at spawn, never time this as a render.
 for(double angle:{0.,1.57079632679,3.14159265,4.712389}){
  auto p=game.pos(),fwd=forward(angle);int before=0,after=0,baseFaces=0,newFaces=0,cards=0;
  for(auto& c:game.cars){
   Pt d=c.p-p;if(d.sq()>155*155)continue;
   int count=faces.at("c"+std::to_string(c.id));before++;baseFaces+=count;
   if(candidate(d,fwd,13,1.55)){after++;newFaces+=count;}
  }
  for(int j=0;j<(int)game.people.size();j++){
   auto d=game.people[j].p-p;if(d.sq()>=85*85)continue;
   int count=faces.at("p"+std::to_string(2+j%8)+"_0");before++;baseFaces+=count;
   if(!candidate(d,fwd,11,1.55))continue;
   if(d.sq()>74*74){cards++;newFaces+=2;}else{after++;newFaces+=count;}
  }
  std::cout<<"heading "<<angle<<" v18 -> v19 dynamic car/NPC sections "<<before<<" -> "<<after+(cards>0)<<" and triangles "<<baseFaces<<" -> "<<newFaces<<" cards "<<cards<<"\n";
 }
 Capture metrics;metrics.begin();for(int i=0;i<600;i++){assert(metrics.add(i<570?.02:.08)==(i==599));}
 assert(metrics.p50==20&&metrics.p95==20&&metrics.p99==80&&std::abs(metrics.fps-600000./13800)<.0001);
 Budget b;b.select(1);for(int i=0;i<600;i++)b.update(.035);assert(b.percent==65);
 for(int i=0;i<1300;i++){b.update(.015);}assert(b.percent==86);
 Synth synth;int16_t audio[24000];synth.render(audio,24000,0,false,false);
 for(int16_t sample:audio)assert(!sample);
 synth.render(audio,24000,12,true,true);
 int peak=0;for(int16_t sample:audio)peak=std::max(peak,std::abs((int)sample));
 assert(peak>500&&peak<32767);std::cout<<"controller test passed, synth peak "<<peak<<"\n";
}
