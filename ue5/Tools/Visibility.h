#pragma once
#include <algorithm>
#include <cmath>
#include <vector>
#include <cstdint>
#include <limits>
namespace visibility {
struct V {
    float x,y,z;
    float axis(int a) const {return a==0?x:a==1?y:z;}
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(float k)const{return {x*k,y*k,z*k};}
    float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
    V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    V unit()const{return *this*(1.f/std::sqrt(std::max(1e-20f,dot(*this))));}
};
struct Triangle {
    V a,e,f;
    Triangle(V p,V q,V r):a(p),e(q-p),f(r-p){}
    V center()const{return a+(e+f)*(1.f/3);}
    bool hit(V p,V d,float limit)const{
        V h=d.cross(f);
        float determinant=e.dot(h);
        if(std::abs(determinant)<1e-9f)return false;
        V s=p-a;
        float u=s.dot(h)/determinant;
        if(u<0||u>1)return false;
        V q=s.cross(e);
        float v=d.dot(q)/determinant;
        if(v<0||v>1-u)return false;
        float t=f.dot(q)/determinant;
        return t>.002f && t<limit;
    }
};
struct Bounds {
    V lo{1e30f,1e30f,1e30f},hi{-1e30f,-1e30f,-1e30f};
    void grow(V p){
        lo={std::min(lo.x,p.x),std::min(lo.y,p.y),std::min(lo.z,p.z)};
        hi={std::max(hi.x,p.x),std::max(hi.y,p.y),std::max(hi.z,p.z)};
    }
    bool intersects(V p,V inv,float limit)const{
        float nearT=0;
        for(int i=0;i<3;i++){
            float a=(lo.axis(i)-p.axis(i))*inv.axis(i);
            float b=(hi.axis(i)-p.axis(i))*inv.axis(i);
            nearT=std::max(nearT,std::min(a,b));
            limit=std::min(limit,std::max(a,b));
            if(nearT>limit)return false;
        }
        return true;
    }
};
struct Tree {
    struct Node {Bounds box; unsigned first,count,escape;};
    std::vector<Triangle> tris;
    std::vector<Node> nodes;
    void split(unsigned first,unsigned end){
        const unsigned id=nodes.size();
        nodes.push_back({{},first,end-first,0});
        Bounds centers;
        for(unsigned i=first;i<end;i++){
            const auto& t=tris[i];
            auto& b=nodes[id].box;
            b.grow(t.a);b.grow(t.a+t.e);b.grow(t.a+t.f);
            centers.grow(t.center());
        }
        if(end-first>6){
            V extent=centers.hi-centers.lo;
            int axis=extent.x>extent.y?0:1;
            if(extent.z>extent.axis(axis))axis=2;
            unsigned mid=first+(end-first)/2;
            auto begin=tris.begin();
            std::nth_element(begin+first,begin+mid,begin+end,[axis](const Triangle& a,const Triangle& b){
                return a.center().axis(axis)<b.center().axis(axis);
            });
            nodes[id].count=0;
            split(first,mid);split(mid,end);
        }
        nodes[id].escape=nodes.size();
    }
    void build(){nodes.clear();if(!tris.empty())split(0,tris.size());}
    static float inverse(float x){return std::abs(x)<1e-25f?1e25f:1.f/x;}
    bool shadow(V p,V d,float limit) const {
        V inv{inverse(d.x),inverse(d.y),inverse(d.z)};
        for(unsigned i=0;i<nodes.size();){
            const auto& n=nodes[i];
            if(!n.box.intersects(p,inv,limit)){i=n.escape;continue;}
            for(unsigned j=n.first;j<n.first+n.count;j++)
                if(tris[j].hit(p,d,limit))return true;
            ++i;
        }
        return false;
    }
    // Cosine-weighted Fibonacci hemisphere, fixed across neighboring cells.
    uint8_t blocked(V p,V normal) const {
        V n=normal.unit();
        V tangent=(std::abs(n.z)<.9f?V{0,0,1}:V{1,0,0}).cross(n).unit();
        V bitangent=n.cross(tangent);
        unsigned sum=0;
        p=p+n*.035f;
        for(int j=0;j<15;j++){
            float r2=(j+.5f)/15, phi=j*2.39996323f;
            V dir=n*std::sqrt(1-r2)+(tangent*std::cos(phi)+bitangent*std::sin(phi))*std::sqrt(r2);
            sum+=shadow(p,dir,5.f);
        }
        return uint8_t(sum);
    }
};
}
