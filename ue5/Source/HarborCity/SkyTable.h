#pragma once
#include <cstdint>
#include <cstring>
#include <vector>
#include <unordered_map>
namespace hc {
// HAO1: tag, record count, payload checksum, then (mesh byte offset,
// mesh checksum, vertex count, packed ray hits). All integers little-endian.
struct SkyTable {
    struct Record { uint32_t fingerprint, vertices, offset; };
    std::vector<uint8_t> bytes;
    std::unordered_map<uint32_t,Record> entries;
    static uint32_t hash(const uint8_t* data,size_t length){
        uint32_t h=2166136261u;
        for(size_t i=0;i<length;i++)h=(h^data[i])*16777619u;
        return h;
    }
    static uint32_t get(const uint8_t* b){
        return uint32_t(b[0])|(uint32_t(b[1])<<8)|(uint32_t(b[2])<<16)|(uint32_t(b[3])<<24);
    }
    bool open(const uint8_t* b,size_t size){
        entries.clear();bytes.clear();
        if(!b||size<12||size>16777216||std::memcmp(b,"HAO1",4))return false;
        uint32_t count=get(b+4);
        if(!count||count>65536||get(b+8)!=hash(b+12,size-12))return false;
        decltype(entries) valid;
        size_t p=12;
        for(uint32_t i=0;i<count;i++){
            if(p+12>size)return false;
            uint32_t key=get(b+p),n=get(b+p+8);
            if(!n||n>1000000||!valid.emplace(key,Record{get(b+p+4),n,uint32_t(p+12)}).second)return false;
            p+=12+(n+1)/2;
        }
        if(p!=size)return false;
        bytes.assign(b,b+size);entries.swap(valid);return true;
    }
    const uint8_t* lookup(uint32_t key,uint32_t n,const uint8_t* mesh,size_t size)const{
        auto it=entries.find(key);
        if(it==entries.end()||it->second.vertices!=n||it->second.fingerprint!=hash(mesh,size))return nullptr;
        return bytes.data()+it->second.offset;
    }
    static unsigned sample(const uint8_t* block,uint32_t i){return (block[i>>1]>>((i&1)*4))&15u;}
};
}
