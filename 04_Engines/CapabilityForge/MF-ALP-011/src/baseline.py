"""Surface residuals on top of the semantic landmark field, fitted in the
common midpoint space. Only works with separately registered whole bodies."""
from fit import *
import hashlib
pairs='P01:G01 P01:G02 P01:P02 G01:P02 G02:P02 P02:P03 P03:P04 P04:P05 P05:P06 P06:P07 P07:P08 P04:I01 I01:P08 P04:P08 P08:P09 P09:P10 P10:P01 P10:G01 P10:G02 P10:P02'.split()
pairs=[tuple(e.split(':')) for e in pairs]
def asset(k):
 reg=load('../MF-ALP-010/proof/'+k+'-fit.json')
 f='../MF-ALP-010/lab/atlas/'+k+'.glb';p,d=read(f);p=world(p,reg)
 x,y,z=p.T.copy()
 if k=='G02':
  t=np.clip((y-.2)/.35,0,1);t=t*t*(3-2*t)
  p[:,0]=x*(1-.24*t)+.127*t;p[:,1]=y-.24*np.maximum(0,y-.24);p[:,2]=z*(1-.24*t)-.068*t
 if k=='P03':p[:,0]=x-.175*np.maximum(y-.165,0)
 v=d['bufferViews'][d['accessors'][4]['bufferView']];raw=P(f).read_bytes()
 tri=np.frombuffer(raw,dtype='<u4',count=d['accessors'][4]['count'],offset=28+int.from_bytes(raw[12:16],'little')+v.get('byteOffset',0)).reshape(-1,3)
 _,first,idx=np.unique(np.round(p,5),axis=0,return_index=True,return_inverse=True);idx=idx.flatten()
 a,b=idx[tri.flatten()],idx[np.roll(tri,1,axis=1).flatten()]
 A=coo_matrix((np.ones(len(a)),(a,b)),shape=(len(first),)*2).tocsr()
 A=A+A.T;A=diags(1/np.maximum(1,np.asarray(A.sum(axis=1)).ravel()))@A
 w=np.fromfile('../MF-ALP-010/lab/atlas/'+k+'.bin',dtype=np.uint8).reshape(-1,8)[first]
 weights=np.zeros((len(w),13));weights[np.arange(len(w))[:,None],w[:,:4]]=w[:,4:]
 weights/=weights.sum(1,keepdims=True)
 return p[first],weights[:,:10],np.array(reg['handles'])[:10],A,idx
