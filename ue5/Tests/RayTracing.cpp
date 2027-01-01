#include "../Source/HarborCity/County.h"
#include "../Source/HarborCity/MeshView.h"
#include "../Source/HarborCity/SkyTable.h"
#include "../Tools/Visibility.h"
#include <cassert>
#include <fstream>
#include <sstream>
#include <random>
#include <iostream>
using namespace visibility;
int main(){
    Tree t;
    V p{0,0,0},up{0,0,1};
    t.tris.emplace_back(V{-50,-50,0},V{50,-50,0},V{0,50,0});
    t.build();
    assert(t.blocked(p,up)==0);
    t.tris.emplace_back(V{-50,-50,2},V{50,-50,2},V{0,50,2});
    t.tris.emplace_back(p,p,p);
    t.build();
    assert(t.shadow(p,up,2.1f)&&!t.shadow(p,up,1.9f));
    assert(!t.shadow(p,{1,0,0},10));
    assert(t.blocked(p,up)==13); // Two grazing rays exceed the 5 m search radius.
    std::mt19937 gen(94);
    auto random=[&](){return int(gen()%20001)*.001f-10;};
    auto pt=[&](){return V{random(),random(),random()};};
    for(int i=0;i<300;i++){V a=pt();t.tris.emplace_back(a,a+pt()*.1f,a+pt()*.1f);}
    t.build();
    for(int j=0;j<20000;j++){
        V a=pt(),d=pt().unit();
        float length=10+random();
        bool expected=false;
        for(const auto& face:t.tris)if(face.hit(a,d,length)){expected=true;break;}
        assert(t.shadow(a,d,length)==expected);
    }
    std::ifstream file("Content/HarborData/Sky.hao",std::ios::binary);
    std::vector<uint8_t> data((std::istreambuf_iterator<char>(file)),{});
    hc::SkyTable sky;
    assert(sky.open(data.data(),data.size()));
    std::ifstream meta("Content/HarborData/City.tsv");
    std::ostringstream text;text<<meta.rdbuf();
    hc::County county;assert(county.read(text.str()));
    std::ifstream pack("Content/HarborData/Meshes.hcb",std::ios::binary);
    size_t mapped=0,occupied=0,eligible=0,ineligible=0;
    for(auto& mesh:county.assets){
        std::vector<uint8_t> raw(mesh.size);pack.seekg(mesh.start);pack.read((char*)raw.data(),mesh.size);
        hc::MeshView view;assert(pack&&view.open(raw.data(),raw.size()));
        auto* block=sky.lookup(mesh.start,view.n,raw.data(),raw.size());
        if(mesh.key!="base"&&mesh.key.front()!='t'){assert(!block);ineligible++;continue;}
        assert(block);
        mapped++;
        for(uint32_t i=0;i<view.n;i++)occupied+=hc::SkyTable::sample(block,i)!=0;
        eligible+=view.n;
        assert(!sky.lookup(mesh.start,view.n+1,raw.data(),raw.size()));
        raw.back()^=2;
        assert(!sky.lookup(mesh.start,view.n,raw.data(),raw.size()));
    }
    assert(occupied&&occupied<eligible&&mapped==sky.entries.size()&&ineligible);
    data.back()^=1;assert(!sky.open(data.data(),data.size())&&sky.entries.empty());
    data.back()^=1;assert(!sky.open(data.data(),data.size()-1));
    assert(!sky.open(nullptr,0));
    std::cout<<"Ray tests passed. 20000 BVH comparisons, "<<mapped<<" static meshes, "<<ineligible
             <<" moving meshes excluded, "<<occupied<<"/"<<eligible<<" vertices partly or fully occluded.\n";
}
