from probe import *
from scipy.optimize import least_squares
def sphere(p):
 # Robust fit to the shell. Reject collar points iteratively.
 o=mid(p);o[1]=np.max(p[:,1])-.134
 def err(z):return length(p-z[:3])-z[3]
 z=least_squares(err,[*o,.14],loss='soft_l1',f_scale=.006).x
 return z
def measure(k,p,c,h,w):
 x,y,z=p.T;r,g,b=c.T
 # Solve a plane through center underside samples. Exclude the fingers and the raised tips.
 panel=p[(np.abs(z)<.54)&(np.abs(x)<.126)&(y<.155)]
 def floor(v):
  d=panel[:,1]-panel[:,[0,2]]@v[:2]-v[2]
  return d*np.where(d>0,.055,1.)
 a,beta,y0=least_squares(floor,[0,0,.01],loss='soft_l1',f_scale=.006).x
 sy=y-x*a-z*beta-y0
 # Restrict to the top cap of the head. Helmet width measured independent of posture.
 head=(w[:,0]>.37)&near(p,h[0],.26)
 top=y[head].max()
 cap=head&(y>top-.158)&(b>r*.94)
 s=sphere(p[cap])
 # Include boots and bindings, reject tips and trouser cuffs
 foot=(sy>.046)&(sy<.147)&(abs(z)>.167)&(abs(z)<.58)&(c.max(1)<100)
 def bounds(u):
  q=np.percentile(u,[1,99],axis=0)
  return np.array([q.mean(0),q[1]-q[0]])
 boots=np.stack([bounds(p[foot&(z*t>0)]) for t in [1,-1]])
 deck=(sy<.035)&(sy>-.02)&(abs(z)<.42)&(abs(x)<.32)
 ends=p[(sy<.135)&(abs(z)>.65)]
 return dict(s=s,plane=[a,beta,y0],sy=sy,boots=boots,cap=cap,foot=foot,deckWidth=bounds(p[deck])[1,0],tips=bounds(ends))
if __name__=='__main__':
 for k in keys:
  p,c,h,t,w=mesh(k);d=measure(k,p,c,h,w)
  print(k,'cap',(d['s']*100).round(1),'boot xz & dims',(d['boots'][:,:,[0,2]].reshape(-1)*100).round().astype(int),'deck',round(100*d['deckWidth']), 'slope', np.round(d['plane'],2),round(d['tips'][1,2],2))
