"""Convert a Harbor City v16/17 data folder to v18 format in a NEW folder. Requires numpy."""
import pathlib,sys,struct,numpy as np
source,out=map(pathlib.Path,sys.argv[1:3])
assert source.resolve()!=out.resolve()
out.mkdir(exist_ok=True,parents=True)
lines=(source/'City.tsv').read_text().splitlines()
boxes=[]
for line in lines:
 f=line.split('\t')
 if f[0]=='box':boxes.append(list(map(float,f[1:])))
boxes=np.asarray(boxes)
# Selective ambient bake on static ground and walls. Distance falloff from the
# vertex offset along the normal. Do not bake the sun, moving shadows or lighting on actors.
def occlude(xyz,attrs):
 x,z,y=xyz[:,1]/100,xyz[:,0]/100,xyz[:,2]/100
 nearby=boxes[(np.abs(boxes[:,0]-x.mean())<210)&(np.abs(boxes[:,1]-z.mean())<210)]
 n=attrs[:,:3].view(np.int8)/127
 xx=x+n[:,1]*.5;zz=z+n[:,0]*.5
 ao=np.zeros(len(x))
 for bx,bz,w,d in nearby:
  edge=np.maximum(0,np.abs(xx-bx)-w)**2+np.maximum(0,np.abs(zz-bz)-d)**2
  ao=np.maximum(ao,np.maximum(0,1-edge/10))
 factor=1-.12*ao*np.clip((6-y)/6,0,1)
 attrs[:,4:7]=np.rint(attrs[:,4:7]*factor[:,None])
def encode(v,key):
 global vertices,raw,count,err,proxy,lods
 xyz=v[:,:12].copy().view('<f4')
 attrs=v[:,12:].copy()
 if key.startswith('t'):occlude(xyz,attrs)
 # Snap to a shared integer grid. Base mesh spans the whole county and keeps floats.
 step=np.array([.5,.5,.025] if key.startswith('t') else [.01,.01,.01],dtype='f')
 grid=np.rint(xyz/step).astype('i4')
 origin=grid.min(axis=0)
 span=grid.max(axis=0)-origin
 quant=key!='base' and span.max()<=65535
 if quant:
  err=max(err,float(np.abs(xyz-grid*step).max()))
  pos=(grid-origin).astype('<u2').view('u1')
 else:pos=v[:,:12]
 aa=np.ascontiguousarray(np.column_stack((pos,attrs)))
 # Preserve the topology of the pose frames for UpdateMeshSection.
 if key[0]=='p': unique,indices=aa,np.arange(len(aa))
 else:
  unique,indices=np.unique(aa.view('V'+str(aa.shape[1])).ravel(),return_inverse=True)
  unique=unique.view('u1').reshape((-1,aa.shape[1]))
 indices=indices.ravel()
 width=2 if len(unique)<=65535 else 4
 ix=indices.astype('<u'+str(width))
 low=ix[:0]
 if key.startswith('t') and len(ix)>3000:
  t=xyz.reshape(-1,3,3)
  # Only prune details below one metre at 400+ m. Keep the whole surrounding tile as a single batch.
  ext=t.max(1)-t.min(1)
  keep=(ext.max(1)>=100)|(t[:,:,2].max(1)<5)
  if keep.mean()<.85:
   low=ix.reshape(-1,3)[keep].ravel();proxy+=len(ix)-len(low);lods+=1
 hdr=struct.pack('<4sIIIII3i3f',b'HC18',len(unique),len(ix),len(low),int(quant),width,*origin,*step)
 vertices+=len(unique);raw+=len(ix);count+=1
 return hdr+unique.tobytes()+ix.tobytes()+low.tobytes()
vertices=raw=count=proxy=lods=0;err=0.
with open(source/'Meshes.hcb','rb') as sf,open(out/'Meshes.hcb','wb') as df,open(out/'City.tsv','w') as f:
 for line in lines:
  a=line.split('\t')
  if a[0]=='mesh':
   assert int(a[2])==sf.tell()
   data=np.frombuffer(sf.read(int(a[3])),dtype='u1').reshape(-1,20)
   packed=encode(data,a[1]);a[2]=str(df.tell());a[3]=str(len(packed));df.write(packed)
  f.write('\t'.join(a)+'\n')
 print(count,'meshes',sf.tell(),'->',df.tell(),'bytes',raw,'->',vertices,'vertices. Max per-axis error (cm)',err,'lower detail tiles',lods,'indices saved',proxy)
