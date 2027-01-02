"""Local QA only. Mesa EGL/GLES2 plus Pillow. Replay trusted frame26 traces."""
import ctypes as c,os,json,sys,pathlib
from PIL import Image
os.environ['EGL_PLATFORM']='surfaceless'
root=pathlib.Path(sys.argv[1])
E,G=c.CDLL('libEGL.so.1'),c.CDLL('libGLESv2.so.2')
I,P,F=c.c_int,c.c_void_p,c.c_float
def egl(name,*args):
 f=getattr(E,'egl'+name)
 f.restype=P
 x=f(*args)
 if not x:raise RuntimeError(name,hex(E.eglGetError()))
 return P(x)
def ints(*a):return (I*len(a))(*a)
d=egl('GetDisplay',0)
egl('Initialize',d,None,None)
cfg=P()
egl('ChooseConfig',d,ints(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3025,16,0x3038),c.byref(cfg),1,c.byref(I()))
ctx=egl('CreateContext',d,cfg,None,ints(0x3098,2,0x3038))
surface=egl('CreatePbufferSurface',d,cfg,ints(0x3057,960,0x3056,540,0x3038))
egl('MakeCurrent',d,surface,surface,ctx)
refs={None:0}
def read(a):return bytes(a) if isinstance(a,list) else (root/a['file']).read_bytes() if a else None
def floats(a):return (F*len(a))(*a)
for i,op in enumerate(json.loads((root/'commands.json').read_text())):
 k,r,*a=op
 if k=='static':
  if not (root/f'data{r}').exists():continue
  k='bufferData';a=[0x8892,{'file':f'data{r}'},0x88e4];r=None
 t=k[0].upper()+k[1:]
 if k.startswith('create') and k not in ('createShader','createProgram'):
  v=I();getattr(G,'glGen'+k[6:]+'s')(1,c.byref(v));refs[r]=v.value;continue
 if k.startswith('bind') and k!='bindAttribLocation':a[1]=refs[a[1]]
 if k.startswith(('uniform','useProgram','compile','shader','link','attach','get','enableVertex','vertexAttrib','bindAttrib')):a[0]=refs[a[0]]
 if k=='attachShader':a[1]=refs[a[1]]
 if k.startswith('get') or k=='bindAttribLocation':a[-1]=a[-1].encode()
 if k=='bufferData':
  b=read(a[1]);a=[a[0],len(b),b,a[2]]
 if k=='shaderSource':a=[a[0],1,c.byref(c.c_char_p(a[1].encode())),None]
 if k=='uniformMatrix4fv':a=[a[0],1,0,floats(a[2])]
 elif k=='uniform3fv':a=[a[0],1,floats(a[1])]
 elif k.startswith('uniform') and k.endswith('f'):a=[a[0],*map(F,a[1:])]
 if k=='clearColor':a=list(map(F,a))
 if k in ('texImage2D','texSubImage2D'):a[-1]=read(a[-1])
 if k.startswith('framebuffer'):a[3]=refs[a[3]]
 if k.startswith('delete'):a=[1,c.byref(I(refs[a[0]]))];t+='s'
 v=getattr(G,'gl'+t)(*a)
 if r is not None:refs[r]=v
 if k in ('compileShader','linkProgram'):
  status=I();which='Shader' if k=='compileShader' else 'Program'
  getattr(G,'glGet'+which+'iv')(a[0],0x8b81 if which=='Shader' else 0x8b82,c.byref(status))
  if not status.value:
   log=c.create_string_buffer(4096);getattr(G,'glGet'+which+'InfoLog')(a[0],4096,None,log)
   raise RuntimeError(i,k,log.value)
 error=G.glGetError()
 if error:raise RuntimeError(i,k,hex(error))
b=c.create_string_buffer(960*540*4)
G.glReadPixels(0,0,960,540,0x1908,0x1401,b)
im=Image.frombytes('RGBA',(960,540),b.raw).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB')
im.save(root/'frame.png')
print('GLES replay passed')
