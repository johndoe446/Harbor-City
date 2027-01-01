#include "../Source/HarborCity/County.h"
#include "../Source/HarborCity/MeshView.h"
#include "../Source/HarborCity/SkyTable.h"
#include "Visibility.h"
#include <fstream>
#include <sstream>
#include <iostream>
#include <thread>
#include <atomic>
using namespace visibility;
using Table=hc::SkyTable;
static void put(std::vector<uint8_t>& out,uint32_t v){
    for(int i=0;i<4;i++)out.push_back(uint8_t(v>>(8*i)));
}
int main(int argc,char** argv){
    if(argc!=2){std::cerr<<"Usage: BakeSky output.hao\n";return 2;}
    std::ifstream meta("Content/HarborData/City.tsv");
    std::ostringstream text;text<<meta.rdbuf();
    hc::County city;
    if(!city.read(text.str()))return 3;
    std::ifstream pack("Content/HarborData/Meshes.hcb",std::ios::binary);
    Tree tree;
    struct Surface{V p,n;};
    std::vector<Surface> surfaces;
    struct Block{uint32_t offset,hash,n;size_t start;};
    std::vector<Block> blocks;
    for(const auto& item:city.assets){
        if(item.key!="base"&&item.key.front()!='t')continue;
        std::vector<uint8_t> data(item.size);
        pack.seekg(item.start);pack.read((char*)data.data(),item.size);
        hc::MeshView view;
        if(!pack||!view.open(data.data(),data.size()))return 4;
        size_t start=surfaces.size();
        blocks.push_back({uint32_t(item.start),Table::hash(data.data(),data.size()),view.n,start});
        for(uint32_t i=0;i<view.n;i++){
            float xyz[3];auto* a=view.read(i,xyz);
            V n{float(int8_t(a[0])),float(int8_t(a[1])),float(int8_t(a[2]))};
            surfaces.push_back({V{xyz[0],xyz[1],xyz[2]}*.01f,n});
        }
        for(uint32_t j=0;j<view.total;j+=3){
            auto a=view.index(j),b=view.index(j+1),c=view.index(j+2);
            if(std::max({a,b,c})>=view.n)return 5;
            tree.tris.emplace_back(surfaces[start+a].p,surfaces[start+b].p,surfaces[start+c].p);
        }
    }
    tree.build();
    std::vector<uint8_t> hits(surfaces.size());
    std::atomic<size_t> cursor{0};
    std::vector<std::thread> workers;
    for(unsigned i=0;i<std::clamp(std::thread::hardware_concurrency(),1u,8u);i++)
        workers.emplace_back([&]{
            while(true){
                size_t j=cursor.fetch_add(256);
                if(j>=surfaces.size())break;
                for(size_t end=std::min(j+256,surfaces.size());j<end;j++){
                    const auto& v=surfaces[j];hits[j]=tree.blocked(v.p,v.n);
                }
            }
        });
    for(auto& worker:workers)worker.join();
    std::vector<uint8_t> out{'H','A','O','1'};
    put(out,blocks.size());put(out,0);
    for(auto b:blocks){
        put(out,b.offset);put(out,b.hash);put(out,b.n);
        for(uint32_t i=0;i<b.n;i+=2)out.push_back(hits[b.start+i]|(i+1<b.n?hits[b.start+i+1]<<4:0));
    }
    auto h=Table::hash(out.data()+12,out.size()-12);
    for(int i=0;i<4;i++)out[8+i]=uint8_t(h>>(8*i));
    Table verify;if(!verify.open(out.data(),out.size()))return 6;
    std::ofstream output(argv[1],std::ios::binary);
    output.write((const char*)out.data(),out.size());output.close();if(!output)return 7;
    std::cout<<blocks.size()<<" static records, "<<tree.tris.size()<<" triangles, "<<hits.size()<<" vertices, "
             <<15*hits.size()<<" rays, "<<std::count(hits.begin(),hits.end(),0)<<" fully open vertices, "<<out.size()<<" bytes\n";
}
