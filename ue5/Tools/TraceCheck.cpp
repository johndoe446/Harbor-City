// Offline AO and sun visibility diagnostic. Rasterizes an orthographic crop of
// the game's static pack and traces sun occluders. Independent of UE shading.
#include "Visibility.h"
#include "../Source/HarborCity/County.h"
#include "../Source/HarborCity/MeshView.h"
#include "../Source/HarborCity/SkyTable.h"
#include <fstream>
#include <iostream>
#include <sstream>
using namespace visibility;
struct Corner {V p,n,albedo,screen;float hits;};
struct Pixel {V p,n,albedo;float hits=0,depth=-1e10f;};
constexpr int W=900,H=600;
static Pixel pixels[H][W];
static void draw(Corner a,Corner b,Corner c){
    V u=b.screen-a.screen,v=c.screen-a.screen;
    float det=u.x*v.y-u.y*v.x;
    if(std::abs(det)<1e-6f)return;
    int x0=std::max(0,int(std::min({a.screen.x,b.screen.x,c.screen.x})));
    int x1=std::min(W-1,int(std::max({a.screen.x,b.screen.x,c.screen.x})));
    int y0=std::max(0,int(std::min({a.screen.y,b.screen.y,c.screen.y})));
    int y1=std::min(H-1,int(std::max({a.screen.y,b.screen.y,c.screen.y})));
    for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
        V delta=V{x+.5f,y+.5f,0}-a.screen;
        float j=(delta.x*v.y-delta.y*v.x)/det,k=(u.x*delta.y-u.y*delta.x)/det,i=1-j-k;
        if(std::min({i,j,k})<-.00001f)continue;
        float z=a.screen.z*i+b.screen.z*j+c.screen.z*k;
        auto& pix=pixels[y][x];
        if(z>pix.depth)pix={a.p*i+b.p*j+c.p*k,(a.n*i+b.n*j+c.n*k).unit(),
            a.albedo*i+b.albedo*j+c.albedo*k,a.hits*i+b.hits*j+c.hits*k,z};
    }
}
int main(){
    std::ifstream meta("Content/HarborData/City.tsv");
    std::ostringstream text;text<<meta.rdbuf();
    hc::County city;
    if(!city.read(text.str()))return 2;
    std::ifstream pack("Content/HarborData/Meshes.hcb",std::ios::binary);
    std::ifstream input("Content/HarborData/Sky.hao",std::ios::binary);
    std::vector<uint8_t> bytes((std::istreambuf_iterator<char>(input)),{});
    hc::SkyTable sky;if(!sky.open(bytes.data(),bytes.size()))return 3;
    Tree tree;
    V camera=V{-1,-.54f,.52f}.unit();
    V right=V{0,0,1}.cross(camera).unit();
    V down=right.cross(camera);
    for(const auto& item:city.assets){
        if(item.key!="base"&&item.key.front()!='t')continue;
        if(item.center.sq()>750*750&&item.key!="base")continue;
        std::vector<uint8_t> data(item.size);
        pack.seekg(item.start);pack.read((char*)data.data(),item.size);
        hc::MeshView view;
        if(!pack||!view.open(data.data(),data.size()))return 4;
        auto* hits=sky.lookup(item.start,view.n,data.data(),data.size());
        if(!hits)return 5;
        std::vector<Corner> corners(view.n);
        for(unsigned i=0;i<view.n;i++){
            float xyz[3];auto* a=view.read(i,xyz);
            V pos=V{xyz[0],xyz[1],xyz[2]}*.01f;
            V rel=pos-V{0,0,18};
            V screen{W*.5f+rel.dot(right)*5,H*.5f+rel.dot(down)*5,rel.dot(camera)};
            V n{float(int8_t(a[0])),float(int8_t(a[1])),float(int8_t(a[2]))};
            corners[i]={pos,n,V{float(a[4]),float(a[5]),float(a[6])},screen,sky.sample(hits,i)/15.f};
        }
        for(unsigned i=0;i<view.total;i+=3){
            auto& a=corners.at(view.index(i));
            auto& b=corners.at(view.index(i+1));
            auto& c=corners.at(view.index(i+2));
            tree.tris.emplace_back(a.p,b.p,c.p);draw(a,b,c);
        }
    }
    tree.build();
    std::ofstream out("TraceCheck.ppm",std::ios::binary);
    out<<"P6\n"<<W*2<<" "<<H<<"\n255\n";
    V sun=V{.45f,-.75f,.48f}.unit();
    size_t lit=0,blocked=0;
    for(auto& row:pixels)for(int mode:{0,1})for(auto& pix:row){
        V rgb{178,198,212};
        if(pix.depth>-1e9f){
            V n=pix.n.dot(camera)<0?pix.n*(-1):pix.n;
            float direct=std::max(0.f,n.dot(sun));
            if(mode&&direct>0){
                lit++;
                if(tree.shadow(pix.p+n*.035f,sun,400)){direct=0;blocked++;}
            }
            float ambient=(.39f+.09f*n.z)*(1-.48f*pix.hits);
            rgb=mode?V{pix.albedo.x*std::sqrt(ambient+1.2f*direct),
                       pix.albedo.y*std::sqrt(ambient*1.1f+direct),
                       pix.albedo.z*std::sqrt(ambient*1.32f+.79f*direct)}:
                     V{255,255,255}*(1-pix.hits);
        }
        for(int ch=0;ch<3;ch++)out.put(char(uint8_t(std::clamp(rgb.axis(ch),0.f,255.f))));
    }
    std::cout<<blocked<<" of "<<lit<<" sun-facing samples occluded in offline diagnostic\n";
    return out&&blocked&&blocked<lit?0:6;
}
