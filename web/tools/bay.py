from random import Random
from math import pi,cos,sin
r=Random(35)
out=['''<svg width="1600" height="930" viewBox="0 0 1600 930" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#142446"/><stop offset=".31" stop-color="#a15d86"/><stop offset=".56" stop-color="#ff956e"/><stop offset=".69" stop-color="#ffce91"/><stop offset=".7" stop-color="#6d5872"/><stop offset="1" stop-color="#16182e"/></linearGradient>
<linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff6cc"/><stop offset="1" stop-color="#ffaf78"/></linearGradient>
<radialGradient id="a"><stop stop-color="#ffca78" stop-opacity=".87"/><stop offset="1" stop-color="#ff9067" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="930" fill="url(#sky)"/><circle cx="1100" cy="433" r="448" fill="url(#a)"/><circle cx="1100" cy="433" r="156" fill="url(#sun)"/>''']
def rect(x,y,w,h,c,o=1):out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{c}" opacity="{o:.2f}"/>')
for i in range(100):
 x=r.randrange(1600);y=r.randrange(480);rect(x,y,r.randint(45,325),r.uniform(.8,6),'#ffe7c5',r.uniform(.015,.16))
for i in range(7):rect(930,417+20*i,340,2+i,'#ffa26d',.77)
for level,c in enumerate(['#ab6572','#633f60','#332e4b','#21273f']):
 x=0
 while x<1600:
  w=r.randint(18,73);h=r.randint(36,215)*(1+1.1*(abs(x-811)<126 or abs(x-1340)<107))*(1-level*.15)
  y=627-h
  rect(x,y,w,h,c)
  rect(x+w*.75,y,w*.25,h,'#ffb381',.17)
  if r.random()<.36:rect(x+5,y-11,w-11,11,c);rect(x+w*.4,y-45,1.7,45,c)
  for j in range(0,int(h)-7,9):
   if r.random()<.45:rect(x+4,y+5+j,w*r.uniform(.2,.75),2,'#ffd992',r.uniform(.12,.6))
  x+=w+r.randint(0,23)
rect(0,627,1600,134,'#36304e')
for j in range(870):
 x=r.randrange(1600);y=r.randrange(628,761);rect(x,y,r.randint(9,79),r.uniform(.6,2),'#ffae77' if abs(x-1055)<103 else '#b48796',r.random()*.5)
rect(0,747,1600,183,'#121723')
for i in range(130):rect(r.randrange(1600),r.randrange(754,930),r.randrange(40,320),r.random()*3,'#ad6975',.10)
for x,y,h,lean in [(1460,203,553,89),(1570,392,364,62),(622,377,372,-78),(67,80,684,-124)]:
 out.append(f'<path d="M{x+lean} {y+h} Q{x+lean} {y+h*.4} {x} {y} Q{x+lean+23} {y+h*.42} {x+lean+27} {y+h}Z" fill="#191d31"/>')
 for j in range(15):
  a=2*pi*j/15;u=h*.42*cos(a);v=h*.21*sin(a);d=h*r.uniform(.10,.26)
  out.append(f'<path d="M{x} {y} q{u*.52} {v-d} {u} {v+d*.69} Q{x+u*.5} {y+v-d+37} {x} {y}" fill="#191d31"/>')
  for n in range(3,16):
   t=n/16;px=x+u*t;py=y+2*(1-t)*t*(v-d)+t*t*(v+d*.69)
   out.append(f'<path d="M{px:.0f} {py:.0f} l{u*.061:.1f} {h*.073*(1-t)+6:.1f} l{-u*.03:.1f} {-h*.075*(1-t)-11:.1f}Z" fill="#191d31"/>')
open('dist/bay.svg','w').write(''.join(out)+'</svg>')
