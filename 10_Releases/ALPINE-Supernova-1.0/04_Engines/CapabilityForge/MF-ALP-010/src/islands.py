from fit import *
from scipy.sparse.csgraph import connected_components
def check(f,k):
 p,d=read(f);p=world(p,registration(k))
 v=d['bufferViews'][d['accessors'][4]['bufferView']];raw=P(f).read_bytes()
 tri=np.frombuffer(raw,dtype='<u4',count=d['accessors'][4]['count'],offset=28+int.from_bytes(raw[12:16],'little')+v.get('byteOffset',0)).reshape(-1,3)
 _,idx=np.unique(np.round(p,5),axis=0,return_inverse=True);idx=idx.flatten()
 a,b=idx[tri.flatten()],idx[np.roll(tri,1,axis=1).flatten()]
 A=coo_matrix((np.ones(len(a)),(a,b)),shape=(idx.max()+1,)*2).tocsr()
 n,c=connected_components(A,directed=False)
 groups=c[idx];order=np.argsort(-np.bincount(groups))
 print(k,n)
 for i in order[:4]:
  q=p[groups==i];print(i,len(q),q.min(0).round(2),q.max(0).round(2))
 if len(order)>1:
  P('proof/'+k+'-island.json').write_text(json.dumps(np.where(groups!=order[0])[0].tolist()))
for k in sys.argv[1:]:check('masters/'+k+'.glb',k)
