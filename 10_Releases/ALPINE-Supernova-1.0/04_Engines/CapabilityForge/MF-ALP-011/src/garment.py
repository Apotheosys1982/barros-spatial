from sections import *
def unit(a):return a/max(length(a),1e-10)
def span(a):return np.percentile(a,96)-np.percentile(a,4)
def clothing(p,c,h,w):
 x,y,z=p.T;r,g,b=c.T
 shoulders=h[[1,4]].mean(0);spine=unit(shoulders-h[7])
 lat=unit(h[4]-h[1]);side=unit(np.cross(spine,lat));lat=unit(np.cross(side,spine))
 back=(p-h[7])@spine
 # torso shell near middle of orange panel
 o=(r>g*1.54)&(r>b*1.4)&(r>88)
 mid=o&(w[:,0]<.35)&(back>.105)&(back<.34)&(abs((p-h[7])@lat)<.325)
 torso=p[mid]
 rib=span(torso@lat);depth=span(torso@side)
 diam=[];masks=[]
 for i,j,ids in [(8,10,[8]),(9,11,[9]),(1,2,[1,2]),(4,5,[4,5])]:
  u=unit(h[j]-h[i]);v=p-(h[j]+h[i])/2
  radial=length(np.cross(v,u))
  mask=(abs(v@u)<.085)&(radial<(.195 if i>=8 else .139))&(b>1.3*r)&(b>40)&(w[:,ids].sum(1)>.14)
  m=v[mask];m-=np.outer(m@u,u)
  radius=length(m-midpoints(m))
  diam.append(np.median(radius)*2);masks.append(mask)
 return np.array([rib,depth,*diam]),masks,mid
def midpoints(q):return np.mean(np.percentile(q,[5,95],axis=0),axis=0)
if __name__=='__main__':
 for k in keys:
  p,c,h,t,w=mesh(k)
  d=clothing(p,c,h,w)[0]
  print(k,'shell',np.rint(d*100).astype(int),'thigh',np.round([length(h[7]+(h[4]-h[1])*s-h[j]) for j,s in ((8,-.32),(9,.32))],2))
