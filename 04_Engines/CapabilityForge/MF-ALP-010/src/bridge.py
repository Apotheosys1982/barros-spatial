"""Surface residuals on top of the semantic landmark field, fitted in the
common midpoint space. Only works with separately registered whole bodies."""
from fit import *
import hashlib
pairs='P01:G01 P01:G02 P01:P02 G01:P02 G02:P02 P02:P03 P03:P04 P04:P05 P05:P06 P06:P07 P07:P08 P04:I01 I01:P08 P04:P08 P08:P09 P09:P10 P10:P01 P10:G01 P10:G02 P10:P02'.split()
pairs=[tuple(e.split(':')) for e in pairs]
def asset(k):
 reg=load('proof/'+k+'-fit.json')
 f='lab/atlas/'+k+'.glb';p,d=read(f);p=world(p,reg)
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
 w=np.fromfile('lab/atlas/'+k+'.bin',dtype=np.uint8).reshape(-1,8)[first]
 weights=np.zeros((len(w),13));weights[np.arange(len(w))[:,None],w[:,:4]]=w[:,4:]
 weights/=weights.sum(1,keepdims=True)
 return p[first],weights[:,:10],np.array(reg['handles'])[:10],A,idx
def correction(p,q,mapq,mapp,A):
 d,ind=mapq;_,back=mapp
 delta=q[ind]-p
 # Symmetric surface coverage balances many-to-one matching at silhouettes.
 counts=np.bincount(back,minlength=len(p))[:,None]
 sums=np.column_stack([np.bincount(back,v,minlength=len(p)) for v in (q-p[back]).T])
 force=(delta*1.6+sums)/(counts+1.6)
 for _ in range(27):force=A@force
 return force*.35
def metrics(a,b):
 return [cKDTree(q).query(p,workers=2) for p,q in [(a,b),(b,a)]]
def stats(m):
 d=np.concatenate([x[0] for x in m])*1000
 return [round(np.mean(d),2),round(np.percentile(d,95),2)]
def fit(i,j,f):
 p,w,h,A,ix=asset(i);q,v,k,B,jx=asset(j)
 bare=stats(metrics(p,q))
 a=p+w@(k-h)*.5;b=q+v@(h-k)*.5
 m=metrics(a,b);initial=stats(m)
 u=a;t=b
 for it in range(4):
  prev=u;u=u+correction(u,t,m[0],m[1],A)
  t=t+correction(t,prev,m[1],m[0],B)
  m=metrics(u,t)
 def encode(v,ix):
  return np.clip(np.rint(v[ix]*1000),-125,125).astype('int8').tobytes()
 f.write_bytes(encode(u-a,ix)+encode(t-b,jx))
 return dict(raw=bare,aligned=initial,bridge=stats(m))
if __name__=='__main__':
 ids=load('src/points.json')
 header=[];lines=[]
 metrics_file=P('proof/residuals.json')
 report=load(metrics_file) if metrics_file.exists() else {}
 for i,j in pairs:
  if i not in ids or j not in ids:continue
  name=i+j;f=P('lab/atlas/'+name+'.bin')
  if not f.exists() or name not in report or i in sys.argv or j in sys.argv:
   report[name]=fit(i,j,f);print(name,report[name],flush=True)
   metrics_file.write_text(json.dumps(report,indent=1))
  header.append("import "+name+" from '../atlas/"+name+".bin'");lines.append(name)
 P('lab/src/bridges.js').write_text('\n'.join(header)+'\nexport default {'+','.join(lines)+'}\n')
