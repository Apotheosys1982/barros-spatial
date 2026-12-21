from section import read
import sys, json,numpy as np
from pathlib import Path as P
fits={}
for name,key in [('pair','weddle'),('triple','triple')]:
 f=P('local/small/'+key+'.glb')
 if not f.exists():continue
 p,d=read(f)
 bottom=p[:,1].min()
 h=np.ptp(p[:,1])
 q=p[p[:,1]<bottom+h*.16]
 v=np.linalg.eigh(np.cov(q[:,[0,2]].T))[1][:,1];v=np.array([v[0],0,v[1]])
 if np.dot(p[p[:,1]>p[:,1].max()-.08].mean(0)-p.mean(0),v)>0:v=-v
 x=np.cross([0,1,0],v)
 z=q@v
 tips=[q[z<z.min()+.06],q[z>z.max()-.06]]
 def mid(a):return (a.min(0)+a.max(0))*.5
 vec=mid(tips[1])-mid(tips[0]);vec[1]=0;vec/=np.linalg.norm(vec)
 x=np.cross([0,1,0],vec)
 z=q@vec
 size=1.58/np.ptp(z)
 center=vec*mid(z)+x*np.mean([mid(a@x) for a in tips])+[0,bottom+.009,0]
 print(name,'tail',vec.round(3),'center',center.round(3),'scale',size,'head',(p[-1]-p[-1]+p[p[:,1]>p[:,1].max()-.05].mean(0)-center)*size)
 fits[name]={'yaw':-float(np.arctan2(vec[0],vec[2])),'center':center.tolist(),'scale':float(size),'height':float(h*size)}
P('lab/src/alignment.json').write_text(json.dumps(fits,indent=2))
