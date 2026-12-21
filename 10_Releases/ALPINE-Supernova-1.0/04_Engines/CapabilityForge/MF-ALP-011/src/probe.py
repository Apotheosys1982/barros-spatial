from baseline import *
import itertools
keys=sorted(load('src/points.json'))
def mesh(k):
 f='../MF-ALP-010/lab/atlas/'+k+'.glb'
 raw=P(f).read_bytes();p,d=read(f);base=28+int.from_bytes(raw[12:16],'little')
 def arr(i,n=3,ty='<f4'):
  a=d['accessors'][i];v=d['bufferViews'][a['bufferView']]
  return np.frombuffer(raw,dtype=ty,count=a['count']*n,offset=base+v.get('byteOffset',0)).reshape(-1,3 if i==4 else n)
 uv=(arr(3,2).clip(0,.99999)*768).astype(int)
 c=np.fromfile('local/'+k+'.rgb',dtype=np.uint8).reshape(768,768,3)[uv[:,1],uv[:,0]].astype(float)
 p,w,h,A,ix=asset(k)
 return p[ix],c,np.array(load('../MF-ALP-010/proof/'+k+'-fit.json')['handles']),arr(4,1,'<u4'),w[ix]
def length(v):return np.linalg.norm(v,axis=-1)
def near(p,a,r):return length(p-a)<r
def mid(p):return (np.percentile(p,2,axis=0)+np.percentile(p,98,axis=0))*.5
if __name__=='__main__':
 for k in keys:
  p,c,h,t,w=mesh(k)
  r,g,b=c.T
  orange=(r>1.4*g)&(r>1.7*b)&(r>75)
  x,y,z=p.T
  helm=p[(w[:,0]>.5)&(y>h[0,1]-.04)&(r<.95*b)]
  low=p[(y<.22)&(abs(z)<.52)&(abs(z)>.17)&(np.max(c,axis=1)<90)]
  chest=h[[1,4]].mean(0)
  torso=chest-h[7]
  a=p[orange&(w[:,0]<.24)&(w[:,7]>.1)]
  print(k,'links',np.rint(np.array([length(h[i]-h[j]) for i,j in [(1,4),(1,2),(2,3),(4,5),(5,6),(8,10),(9,11)]]+[length(torso)])*100).astype(int),'cap',np.round(np.ptp(helm,axis=0)*100).astype(int),'orange',c[orange].mean(0).astype(int),'boots',np.rint([mid(low[low[:,2]*s>0])[2]*100 for s in (1,-1)]).astype(int))
