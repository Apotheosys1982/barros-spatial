"""Packing-domain robust filter. Preserve raw Monte Carlo products for auditing."""
from array import array
import json,math,statistics,struct,zlib
def read(name):
 a=array('f',open(name+'.f32','rb').read())
 assert len(a)==36096*8 and all(math.isfinite(x) and x>=0 for x in a)
 return a
raw=read('production')
o=raw[:]
charts=[(2,2,121,63),(127,2,59,39),(2,69,101,52),(110,69,51,53),(127,46,59,16)]
covered=set()
for x,y,w,h in charts:
 def idx(i,j):return (x+max(0,min(i,w-1))+192*(y+max(0,min(j,h-1))))*8
 for j in range(-2,h+2):
  for i in range(-2,w+2):
   dst=(x+i+192*(y+j))*8
   assert dst not in covered and raw[dst+7]==1
   covered.add(dst)
   c=idx(i,j)
   near=[idx(i+a,j+b) for a in (-1,0,1) for b in (-1,0,1)]
   weights=[math.exp(-15*abs(raw[k+3]-raw[c+3])) for k in near]
   for t in (4,5,6):
    m=statistics.median(raw[k+t] for k in near)
    o[dst+t]=sum(min(raw[k+t],2*m+.012)*v for k,v in zip(near,weights))/sum(weights)
o.tofile(open('lighting.f32','wb'))
def rmse(a,b):
 return math.sqrt(sum((a[i]-b[i])**2 for i in range(len(a)) if i%8 in (4,5,6))/ (len(a)*3/8))
report={'preview_vs_production':rmse(read('preview'),raw),'development_vs_production':rmse(read('dev'),raw),'filter_vs_production':rmse(o,raw),'texels':sum(w*h for x,y,w,h in charts),'padded':len(covered),'charts':charts,'format':'RGB direct sky, visibility, RGB indirect, valid. Radiance linear, E/pi','raw':len(raw)*4,'deflate':len(zlib.compress(o.tobytes()))}
json.dump(report,open('evidence/packing.json','w'),indent=2)
print(report)
