"""Lossless geometry repack. Source must be the v18, v19 or v20 directory."""
from pathlib import Path
import struct, zlib, sys
src,dst=map(Path,sys.argv[1:3])
if src.resolve()==dst.resolve():raise ValueError("Keep the input intact")
dst.mkdir(exist_ok=True,parents=True)
def encode(block):
    magic,n,count,proxy,q,width=struct.unpack_from("<4sIIIII",block)
    assert magic==b"HC18"
    stride=14 if q else 20
    pos=48+n*stride
    # Group attributes by byte lane. Use modular first differences for indices.
    out=bytearray(block[:48])
    out.extend(b''.join(block[48+i:pos:stride] for i in range(stride)))
    for i in range(width):
        lane=block[pos+i::width]
        out.extend((a-b)&255 for a,b in zip(lane,b'\0'+lane))
    stream=zlib.compress(out,8)
    assert zlib.decompress(stream)==out
    return b"HC21"+struct.pack("<I",len(block))+stream
with (src/'Meshes.hcb').open('rb') as r,(dst/'Meshes.hcb').open('wb') as w,(dst/'City.tsv').open('w') as index:
    for line in (src/'City.tsv').read_text().splitlines():
        f=line.split('\t')
        if f[0]=='mesh':
            assert r.tell()==int(f[2])
            encoded=encode(r.read(int(f[3])))
            f[2:4]=[str(w.tell()),str(len(encoded))]
            w.write(encoded)
        index.write('\t'.join(f)+'\n')
    assert not r.read(1)
    print(r.tell(),w.tell())
