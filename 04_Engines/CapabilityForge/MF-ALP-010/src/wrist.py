from bridge import *
for k in sys.argv[1:]:
 p,w,h,A,ix=asset(k)
 elbow,hand=h[2:4]
 axis=(hand-elbow)/np.linalg.norm(hand-elbow)
 f=(p-hand)@axis
 near=(np.linalg.norm(np.cross(p-hand,axis),axis=1)<.13)&(w[:,3]+w[:,2]>.5)
 print(k, 'axis',axis.round(2))
 for t in np.arange(-.32,.16,.02):
  s=p[near&(abs(f-t)<.01)]
  if len(s)<5:continue
  print(round(t*100),len(s),*np.round((s.min(0)+s.max(0))*50,1),np.round(np.sort(np.linalg.eigvalsh(np.cov(s.T))[-2:])**.5*141,1))
