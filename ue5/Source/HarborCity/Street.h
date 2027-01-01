#pragma once
#include <cmath>
#include <cstdint>
namespace hc {
// Original local-space roadside kits. Ground anchors, positions and extents are in metres.
struct Prop{double x,z,y;int kind,turn;double w,d;};
struct Point3{
 double x,y,z;
 Point3 operator-(Point3 b)const{return {x-b.x,y-b.y,z-b.z};}
 Point3 cross(Point3 b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 double norm()const{return std::sqrt(x*x+y*y+z*z);}
};
template<class Emit> void furniture(Prop p,Emit emit){
 constexpr uint32_t ink=0x223540,brass=0xc9904e,cream=0xf9ecc9,teal=0x236668,wood=0xab6236;
 auto transform=[&](Point3 a){
  for(int r=0;r<p.turn;r++)a={a.z,a.y,-a.x};
  return Point3{a.x+p.x,a.y+p.y,a.z+p.z};
 };
 auto face=[&](Point3 a,Point3 b,Point3 c,Point3 d,uint32_t col){
  emit(transform(a),transform(b),transform(c),transform(d),col);
 };
 auto box=[&](double x,double y,double z,double w,double h,double depth,uint32_t col){
  double l=x-w*.5,r=x+w*.5,f=z-depth*.5,b=z+depth*.5,t=y+h;
  Point3 A{l,y,f},B{r,y,f},C{r,y,b},D{l,y,b},E{l,t,f},F{r,t,f},G{r,t,b},H{l,t,b};
  face(E,H,G,F,col);face(A,B,C,D,col);face(A,E,F,B,col);face(B,F,G,C,col);face(C,G,H,D,col);face(D,H,E,A,col);
 };
 auto radial=[](double a,double y,double r){return Point3{r*std::cos(a),y,r*std::sin(a)};};
 auto ring=[&](double y,double t,double r,double u,uint32_t col,int n=12){
  for(int i=0;i<n;i++){
   double a=6.28318530718*i/n,b=6.28318530718*(i+1)/n;
   face(radial(a,y,r),radial(a,t,u),radial(b,t,u),radial(b,y,r),col);
  }
 };
 switch(p.kind){
#include "District.inl"
 case 0: // Promenade bench
  for(double i:{-.72,.72}){box(i,0,0,.075,.43,.51,ink);box(i,.42,.233,.058,.49,.065,ink);box(i,.61,0,.055,.04,.5,ink);box(i,.44,-.19,.05,.18,.05,ink);}
  for(int i=0;i<5;i++)box(0,.426,-.22+.1*i,1.85,.044,.087,i%2?wood:0xc68451);
  for(int i=0;i<3;i++)box(0,.535+.126*i,.19,1.85,.107,.04,i%2?wood:0xb97546);
  break;
 case 1: // Fluted bin
  ring(0,.08,.24,.27,ink);ring(.08,.88,.27,.30,teal,16);ring(.88,.95,.313,.313,ink);ring(.95,1.03,.313,.15,brass);ring(1.03,.89,.15,.11,ink);
  for(int i=0;i<12;i++){auto a=radial(i*.52359878,.17,.283);box(a.x,.17,a.z,.026,.64,.026,ink);}
  break;
 case 2: // Yucca in a tapered planter
  ring(0,.51,.32,.49,0xb75c3b);ring(.51,.61,.50,.50,0xe6a575);ring(.61,.60,.50,.02,0x44322a);
  for(int i=0;i<17;i++){
   double a=i*2.39996,h=.84+.046*i,r=.72-.029*i;
   auto tip=radial(a,h,r);
   face(radial(a-.68,.6,.106),radial(a-.27,h*.88,r*.63),tip,radial(a+.27,h*.88,r*.63),i%3?0x508355:0x81ac53);
  }
  break;
 case 3: // Pier safety bollard
  ring(0,.12,.17,.129,ink);ring(.12,.81,.105,.097,0x35434b);ring(.67,.75,.11,.11,0xf6bc3c);
  ring(.81,.88,.112,.014,brass);break;
 case 4: // Twin parking meter
  ring(0,1.03,.047,.044,ink);box(0,1,0,.37,.32,.18,teal);
  for(double i:{-.09,.09}){box(i,1.14,-.098,.15,.096,.022,0x92ccbb);box(i,1.066,-.1,.081,.026,.018,ink);}
  box(0,1.319,0,.39,.043,.218,cream);break;
 case 5: // Freight pallet with fish crates
  for(double i:{-.51,0.,.51})box(i,0,0,.11,.12,1.05,wood);
  for(int j=0;j<7;j++)box(0,.12,.15*j-.45,1.3,.047,.125,0xd5ac78);
  for(double i:{-.31,.31})for(int j=0;j<3;j++){
   box(i,.17+.27*j,0,.56,.22,.85,j%2?teal:0xbf5e37);box(i,.39+.27*j,0,.595,.05,.88,cream);
   for(double k:{-.43,.43})box(i,.30+.27*j,k,.26,.054,.014,ink);
  }break;
 case 6: // Segmented beach parasol
  ring(0,2.39,.039,.029,cream,8);
  for(int i=0;i<16;i++){
   double a=i*.3926990817,b=(i+1)*.3926990817;
   uint32_t fill=i%2?cream:0xe56752;
   face(radial(a,1.94,1.27),radial(a,2.38,.028),radial(b,2.38,.028),radial(b,1.94,1.27),fill);
   face(radial(a,1.81,1.26),radial(a,1.94,1.27),radial(b,1.94,1.27),radial(b,1.81,1.26),fill);
  }break;
 case 7: // Flared harbour luminaire
  ring(0,.18,.196,.16,ink);ring(.18,.73,.155,.08,teal);
  ring(.73,3.06,.073,.05,ink);ring(3.06,3.17,.072,.21,brass);
  ring(3.17,3.61,.19,.255,0xffdf97,8);ring(3.61,3.78,.32,.044,teal,8);
  for(int i=0;i<4;i++){auto v=radial(i*1.570796,0,.175);box(v.x,3.16,v.z,.031,.48,.031,ink);}
  break;
 }
}
}
