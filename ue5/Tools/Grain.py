"""Generate a seamless roughness/detail field with two octaves of aggregate."""
import math,random,zlib,struct,pathlib
r=random.Random(4491)
N=256
noise=[[[r.uniform(-1,1) for i in range(k)] for j in range(k)] for k in [8,32,128]]
def value(t,x,y):
 n=len(t)
 x,y=x*n/N,y*n/N
 i,j=int(x),int(y)
 u,v=x-i,y-j
 def line(a):return t[a%n][i]*(1-u)+t[a%n][(i+1)%n]*u
 return line(j)*(1-v)+line(j+1)*v
def row(y):
 a=bytearray([0])
 for x in range(N):
  k=[value(t,x,y) for t in noise]
  fine=r.uniform(-1,1)
  grain=round(191+17*k[0]+13*k[1]+24*k[2]+10*fine)
  rough=round(173+25*k[0]+22*k[2]+31*fine)
  a.extend([grain,rough,round(161+60*k[1])])
 return bytes(a)
def chunk(t,b):return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b))
pathlib.Path('Tools/Breakwater.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(row(y) for y in range(N))))+chunk(b'IEND',b''))
