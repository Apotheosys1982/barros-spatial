from board import *
from scipy.sparse.csgraph import connected_components
def clusters(k):
 p,c=xyz(k)
 r,g,b=c.T
 aqua=(g>100)&(b>110)&(g>1.36*r)&(g>.64*b)
 a=p[aqua];n,idx=connected_components(cKDTree(a).sparse_distance_matrix(cKDTree(a),.04))
 ids=np.argsort(-np.bincount(idx))
 for i in ids[:9]:
  q=a[idx==i];print(i,len(q),np.round(centre(q),3),np.ptp(q,axis=0).round(2))
 return p,a,idx
if __name__=='__main__':
 k=sys.argv[1];p,a,idx=clusters(k)
 if len(sys.argv)>2:
  l,r=map(int,sys.argv[2:4])
  u,v=a[idx==l],a[idx==r]
  if l==r:
   q=u@pc(u)[:,-1];v=u[q<q.min()+.07];u=u[q>q.max()-.07]
  o=(centre(u)+centre(v))/2
  z=norm(centre(u)-centre(v));A=np.vstack([u,v])-o
  x=pc(A-np.outer(A@z,z))[:,-1]
  if np.cross(z,x)[1]<0:x=-x
  y=norm(np.cross(z,x));x=norm(np.cross(y,z))
  z=norm(np.cross(x,y))
  basis=np.array([x,y,z]);d=(p-o)@basis.T;w=np.ptp(A@z)
  roi=(abs(d[:,0])<w*.15)&(abs(d[:,1])<w*.14)
  floor=d[roi];candidates=floor[floor[:,1]<np.percentile(floor[:,1],.7)+w*.018]
  yy=pc(candidates)[:,0]
  if yy[1]<0:yy=-yy
  y=norm(yy@basis);x=norm(np.cross(y,z));z=norm(np.cross(x,y))
  basis=np.array([x,y,z]);d=(p-o)@basis.T;floor=d[roi]
  offset=o+np.array([centre(A@x),np.percentile(floor[:,1],.15),centre(floor[:,2])])@basis
  P('proof/'+k+'-frame.json').write_text(json.dumps(dict(origin=offset.tolist(),axes=basis.tolist(),scale=1.58/np.ptp(floor[:,2]))))
