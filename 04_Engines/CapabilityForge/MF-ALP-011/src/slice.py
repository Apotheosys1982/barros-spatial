from stations import *
for k in sys.argv[1:]:
 p,c,h,t,w=mesh(k);d=measure(k,p,c,h,w)
 x,y,z=p.T;sy=d['sy']
 print(k)
 for lo in range(0,26,3):
  out=[]
  for band in [z>.56,(z>.23)&(z<.44),abs(z)<.13]:
   a=p[band&(sy>=lo*.01)&(sy<(lo+3)*.01)]
   out.append((np.percentile(a[:,0],[2,98])*100).round().astype(int).tolist() if len(a) else [])
  print(lo,out)
