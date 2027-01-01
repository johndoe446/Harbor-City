"""Rasterize game pose geometry directly into a shared 2048x1024 GPU sprite atlas.
Columns 0..19 hold four viewpoints per gait pose. Right-hand strips are reusable trims."""
import struct,numpy as np,sys,zlib,binascii,pathlib
src=pathlib.Path(sys.argv[1])
image=np.zeros((1024,2048,4),dtype='u1')
pack=open(src/'Meshes.hcb','rb')
for line in open(src/'City.tsv'):
 a=line.split()
 if a[0]!='mesh' or not a[1].startswith('p') or int(a[1][1])<2: continue
 pack.seek(int(a[2]));m=pack.read(int(a[3]));v=np.frombuffer(m,dtype=np.uint8).reshape(-1,20)
 pos=v[:,:12].copy().view('f').reshape(-1,3,3)/100.
 color=v[:,16:19].reshape(-1,3,3)
 style=int(a[1][1])-2;frame=int(a[1][-1])
 for view in range(4):
  th=np.pi/2*view
  depth=pos[:,:,0]*np.cos(th)+pos[:,:,1]*np.sin(th)
  x=32-(pos[:,:,1]*np.cos(th)-pos[:,:,0]*np.sin(th))*56
  y=121-pos[:,:,2]*56
  dst=image[style*128:(style+1)*128,(frame*4+view)*64:(frame*4+view+1)*64]
  z=np.full((128,64),-10.)
  for i,(xs,ys) in enumerate(zip(x,y)):
   u=xs-xs[0];v1=ys-ys[0];det=u[1]*v1[2]-u[2]*v1[1]
   if abs(det)<.01:continue
   Y,X=np.mgrid[max(0,int(ys.min())):min(128,int(ys.max())+1),max(0,int(xs.min())):min(64,int(xs.max())+1)]
   a1=((X+.5-xs[0])*v1[2]-(Y+.5-ys[0])*u[2])/det
   b1=((Y+.5-ys[0])*u[1]-(X+.5-xs[0])*v1[1])/det
   d=depth[i,0]*(1-a1-b1)+depth[i,1]*a1+depth[i,2]*b1
   mask=(a1>=0)&(b1>=0)&(a1+b1<=1)&(d>z[Y,X])
   z[Y[mask],X[mask]]=d[mask]
   dst[Y[mask],X[mask],:3]=color[i,0];dst[Y[mask],X[mask],3]=255
  assert (dst[:,:,3]>0).sum()>400
# Wayfinding fascia and two inset bands, used on gas and objective signs.
for j,ink in enumerate([(46,227,198),(255,183,45)]):
 slot=image[32+j*128:96+j*128,1408:1920]
 Y,X=np.mgrid[:64,:512];slot[:,:,:3]=ink;slot[:,:,3]=255
 slot[(Y<5)|(Y>58),:3]=[246,241,224]
 slot[(Y>10)&(Y<53)&((X+abs(Y-32))%64<24),:3]=[18,36,51]
def chunk(tag,data):
 return struct.pack('>I',len(data))+tag+data+struct.pack('>I',binascii.crc32(tag+data))
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',2048,1024,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(b'\0'+row.tobytes() for row in image)))+chunk(b'IEND',b'')
pathlib.Path('Tools/CountyAtlas.png').write_bytes(png)
