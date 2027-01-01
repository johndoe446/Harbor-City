#pragma once
#include <cstdint>
#include <cstring>
#include <cmath>
#include <vector>
#if defined(WITH_ENGINE) && WITH_ENGINE
#include "Misc/Compression.h"
#else
#include <zlib.h>
#endif
namespace hc {
// Little-endian HC18. No unaligned loads. A view only lives as long as its byte array.
struct MeshView {
 const uint8_t *data=nullptr,*ids=nullptr;
 uint32_t n=0,total=0,proxy=0,quantized=0,width=0,stride=0;
 int32_t origin[3]{};
 float step[3]{};
 std::vector<uint8_t> expanded;
 bool open(const uint8_t* src,size_t size){
  if(size<8||size>16777216)return false;
  if(!std::memcmp(src,"HC21",4)){
   uint32_t bytes;std::memcpy(&bytes,src+4,4);
   if(bytes<48||bytes>16777216)return false;
   std::vector<uint8_t> lanes(bytes);
#if defined(WITH_ENGINE) && WITH_ENGINE
   if(!FCompression::UncompressMemory(NAME_Zlib,lanes.data(),bytes,src+8,int32(size-8)))return false;
#else
   uLongf length=bytes;
   if(uncompress(lanes.data(),&length,src+8,size-8)!=Z_OK||length!=bytes)return false;
#endif
   if(!header(lanes.data(),bytes))return false;
   expanded.resize(bytes);std::memcpy(expanded.data(),lanes.data(),48);
   auto* input=lanes.data()+48;
   for(uint32_t j=0;j<stride;j++)for(uint32_t i=0;i<n;i++)expanded[48+i*stride+j]=*input++;
   for(uint32_t j=0;j<width;j++){
    uint8_t prev=0;
    for(uint32_t i=0;i<total+proxy;i++){prev+=*input++;expanded[48+n*stride+i*width+j]=prev;}
   }
   data=expanded.data()+48;ids=data+n*stride;return true;
  }
  return header(src,size);
 }
 bool header(const uint8_t* src,size_t size){
  if(size<48||std::memcmp(src,"HC18",4))return false;
  std::memcpy(&n,src+4,4);std::memcpy(&total,src+8,4);std::memcpy(&proxy,src+12,4);
  std::memcpy(&quantized,src+16,4);std::memcpy(&width,src+20,4);
  std::memcpy(origin,src+24,12);std::memcpy(step,src+36,12);
  stride=quantized?14:20;
  if(quantized>1||n>1000000||total>3000000||n==0||total==0||proxy>total||total%3||proxy%3||(width!=2&&width!=4)||
    48+uint64_t(n)*stride+(uint64_t(total)+proxy)*width!=size)return false;
  if(quantized)for(float f:step)if(!(f>0&&f<=1))return false;
  data=src+48;ids=data+n*stride;return true;
 }
 const uint8_t* read(uint32_t i,float* xyz)const{
  const uint8_t* p=data+i*stride;
  if(!quantized){std::memcpy(xyz,p,12);return p+12;}
  uint16_t a[3];std::memcpy(a,p,6);
  for(int j=0;j<3;j++)xyz[j]=float(double(a[j])+origin[j])*step[j];
  return p+6;
 }
 uint32_t index(uint32_t i)const{uint32_t id=0;std::memcpy(&id,ids+i*width,width);return id;}
};
}
