from stations import *
def plane(p):
 x,y,z=p.T;panel=p[(abs(z)<.54)&(y<.155)]
 gen=np.random.default_rng(135)
 sample=panel[gen.integers(0,len(panel),size=(700,3))]
 u=np.cross(sample[:,1]-sample[:,0],sample[:,2]-sample[:,0])
 use=(abs(u[:,1])>.01)&(abs(u[:,0])<abs(u[:,1])*.95)&(abs(u[:,2])<abs(u[:,1])*.24)
 u=u[use];u/=u[:,1,None]
 origins=(sample[use,0]*u).sum(1)
 error=panel@u.T-origins
 score=(abs(error)<.009).sum(0)-.85*(error<-.012).sum(0)
 sel=score.argmax()
 a,b=-u[sel,[0,2]];y0=origins[sel]
 for i in range(3):
  err=panel[:,1]-panel[:,0]*a-panel[:,2]*b-y0
  q=panel[abs(err)<.009]
  a,b,y0=np.linalg.lstsq(np.column_stack([q[:,0],q[:,2],np.ones(len(q))]),q[:,1],rcond=None)[0]
 return np.array([a,b,y0])
def stats(k,p,c,h,w):
 d=measure(k,p,c,h,w)
 x,y,z=p.T
 a,b,y0=plane(p)
 sy=y-a*x-b*z-y0
 deck=(sy<.042)&(sy>-.024)&(abs(z)<.545)
 def bounds(l,r):
  v=np.percentile(l,[r,100-r],axis=0)
  return np.array([v.mean(0),v[1]-v[0]])
 foot=(sy>.055)&(sy<.146)&(abs(z)>.18)&(abs(z)<.58)
 boots=np.stack([bounds(p[foot&(z*t>0)],2) for t in (1,-1)])
 return {**d,'plane':[a,b,y0],'sy':sy,'boots':boots,'foot':foot,'deck':deck,'section':bounds(x[deck],1)}
if __name__=='__main__':
 for k in keys:
  p,c,h,t,w=mesh(k);d=stats(k,p,c,h,w)
  print(k,np.round(d['plane'],3),np.rint(d['section']*100).astype(int),np.rint(d['boots'][:,:,[0,2]].ravel()*100).astype(int))
