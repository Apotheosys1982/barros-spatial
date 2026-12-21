from section import read
import numpy as np,sys,json
for key in sys.argv[1:]:
 p,d=read('local/small/'+key+'.glb')
 print(key,p.shape,p.min(0),p.max(0))
 q=p[p[:,1]<p[:,1].min()+np.ptp(p[:,1])*.24]
 v=np.linalg.eigh(np.cov(q[:,[0,2]].T))[1][:,1];v=np.array([v[0],0,v[1]])
 if np.dot(p[p[:,1]>p[:,1].max()-.075].mean(0)-p.mean(0),v)>0:v=-v
 x=np.cross([0,1,0],v)
 z=p@v
 for a in np.linspace(z.min()+.018,z.max()-.018,10):
  group=p[(abs(z-a)<.016)&(p[:,1]<-.22)]
  if len(group):print(a.round(3),np.quantile(group[:,1],[.02,.5,.98]).round(3),np.quantile(group@x,[.01,.5,.99]).round(3))
 print(v)
