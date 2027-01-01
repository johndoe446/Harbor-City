"""Deterministic roadside placement. Run in the project folder. Requires NumPy only for regeneration."""
from pathlib import Path
import json,math,random,collections,struct,numpy as np
from Verify import readback
world=json.loads(Path('Tools/County.json').read_text())
tsv=Path('Content/HarborData/City.tsv')
rows=[l for l in tsv.read_text().splitlines() if not l.startswith('prop\t')]
rng=random.Random(32931)
pts=[tuple(map(float,l.split('\t')[1:3])) for l in rows if l.split('\t')[0] in ('step','gas','car','hero','npc')]
pts+=[(p['x'],p['z']) for p in world['postcards']]
# Rasterize existing road, facade, trunk and small-object bounds to half-metre bins.
def ix(v):return int(math.floor(v*2))
blocked=set()
def reject(x,z,w,h):
 for u in range(ix(x-w),ix(x+w)+1):
  for v in range(ix(z-h),ix(z+h)+1):blocked.add((u,v))
def clear(x,z,w,h):
 return all((i,j) not in blocked for i in range(ix(x-w),ix(x+w)+1) for j in range(ix(z-h),ix(z+h)+1))
for b in world['obstacles']:
 if -520<b['x']<800 and abs(b['z'])<600:reject(b['x'],b['z'],b['w']/2+.45,b['d']/2+.45)
# Ground surface sampling. Only use flat, existing land triangles with a measured height.
land=world['landRects']+world['land']
def dry(x,z):return any(u<=x<=u+w and v<=z<=v+h for u,v,w,h in land)
roads=[tuple(map(float,l.split()[1:])) for l in rows if l.startswith('road\t') and -620<float(l.split()[1])<850 and abs(float(l.split()[2]))<620]
def onroad(x,z,r):
 for ax,az,bx,bz,w in roads:
  dx=bx-ax;dz=bz-az
  t=max(0,min(1,((x-ax)*dx+(z-az)*dz)/max(.001,dx*dx+dz*dz)))
  if (x-ax-t*dx)**2+(z-az-t*dz)**2<(w*.5+r)**2:return True
 return False
pack=open('Content/HarborData/Meshes.hcb','rb')
floors=[]
for l in rows:
 if not l.startswith('mesh\t'):continue
 _,key,o,size,xc,zc=l.split()
 if key!='base' and (key[0]!='t' or abs(float(xc))>900 or abs(float(zc))>700):continue
 pack.seek(int(o));b=readback(pack.read(int(size)))
 _,n,count,_,q,w,*other=struct.unpack_from('<4sIIIII3i3f',b)
 stride=14 if q else 20
 p=np.ndarray((n,3),dtype='<u2' if q else '<f4',buffer=b,offset=48,strides=(stride,2 if q else 4))
 if q:p=(p+np.array(other[:3]))*np.array(other[3:])
 t=p[np.frombuffer(b,dtype='<u'+str(w),offset=48+n*stride,count=count)].reshape(-1,3,3)/100
 lo=t.min(1);hi=t.max(1);valid=(lo[:,2]<.34)&(hi[:,2]>=0)&(hi[:,2]-lo[:,2]<.003)
 floors.extend(t[valid])
 for a,b in zip(lo[(hi[:,2]>.34)&(lo[:,2]<3)],hi[(hi[:,2]>.34)&(lo[:,2]<3)]):
  if b[0]-a[0]<22 and b[1]-a[1]<22:reject((a[1]+b[1])/2,(a[0]+b[0])/2,(b[1]-a[1])/2,(b[0]-a[0])/2)
floors=np.array(floors)
lo=floors.min(1);hi=floors.max(1)
def surface(x,z):
 heights=[]
 for a,b,c in floors[(lo[:,1]<=x)&(hi[:,1]>=x)&(lo[:,0]<=z)&(hi[:,0]>=z)]:
  u=b-a;v=c-a;d=u[0]*v[1]-u[1]*v[0]
  if abs(d)<1e-6:continue
  f=((z-a[0])*v[1]-(x-a[1])*v[0])/d;g=((x-a[1])*u[0]-(z-a[0])*u[1])/d
  if min(f,g,1-f-g)>=-1e-5:heights.append(a[2])
 return max(heights,default=-1)
sizes=[(1,.34),(.35,.35),(.52,.52),(.18,.18),(.25,.25),(.72,.6),(.14,.14),(.21,.21)]
counts=collections.Counter()
def put(x,z,kind,rot):
 w,d=sizes[kind]
 if rot%2:w,d=d,w
 if not clear(x,z,w+.6,d+.6) or onroad(x,z,max(w,d)+.35):return
 if any((x-p)**2+(z-q)**2<30 for p,q in pts) or not dry(x,z):return
 y=surface(x,z)
 if y<0:return
 if any(abs(surface(x+i*w,z+j*d)-y)>.065 for i,j in [(1,1),(-1,-1),(-1,1),(1,-1)]):return
 reject(x,z,w+2,d+2);counts[kind]+=1
 rows.append(f'prop\t{x:.2f}\t{z:.2f}\t{y:.4f}\t{kind}\t{rot}\t{w}\t{d}')
for x in range(-240,241,80):
 for z in range(-240,240,80):
  for rot in range(4):
   start=x if rot%2==0 else z
   for step in [19,42,62]:
    if rng.random()<.46:continue
    a=start+step+rng.uniform(-2,2);b=(z if rot%2==0 else x)+12.1*(1 if rot<2 else -1)
    kind=rng.choice([0,1,2,3,4,7,7])
    put(a if rot%2==0 else b,b if rot%2==0 else a,kind,rot)
for i in range(130):put(rng.uniform(273,309),rng.uniform(-240,240),rng.choice([0,2,6,6]),rng.randrange(4))
for i in range(140):put(rng.uniform(62,232),rng.uniform(314,410),rng.choice([5,5,3,1]),rng.randrange(4))
assert len(counts)==8
tsv.write_text('\n'.join(rows)+'\n')
print('placements',counts)
