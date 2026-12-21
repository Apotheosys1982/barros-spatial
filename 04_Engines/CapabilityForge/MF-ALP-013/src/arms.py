# Use surface connectivity to keep torso and sleeve weights apart through the underarm.
from collections import defaultdict, deque
def segments(o,v):
 m=o.data
 xyz=np.round(v*100000).astype(int)
 weld={};links=defaultdict(set)
 for i,xyz0 in enumerate(xyz):
  p=weld.setdefault(tuple(xyz0),i)
  if p!=i:links[i].add(p);links[p].add(i)
 for e in m.edges:
  a,c=e.vertices;links[a].add(c);links[c].add(a)
 for height in [1.35,1.33,1.30,1.28,1.25,1.22,1.20,1.17,1.13,1.11,1.08,1.05]:
  marked=set(np.nonzero((abs(v[:,0])>.28)&(v[:,2]<1.05)&(v[:,2]>.775))[0])
  todo=deque(marked)
  while todo:
   for j in links[todo.popleft()]:
    if j not in marked and v[j,2]<height:
     marked.add(j);todo.append(j)
  print('SLEEVE',height,len(marked))
  if not any(abs(v[i,0])<.098 for i in marked):break
 return marked,height,links
def refine(v,rows,links,joints):
 keys=list(joints)
 a=np.array([[r.get(k,0.) for k in keys] for r in rows])
 ids=np.nonzero(((v[:,2]>1.237)&(v[:,2]<1.491))|((v[:,2]>.79)&(v[:,2]<.975)&(abs(v[:,0])<.22)))[0]
 dest,source=np.array([(i,j) for i in ids for j in links[i]]).T
 div=np.maximum(1,np.bincount(dest,minlength=len(a)))[ids]
 for i in range(19):
  sums=np.zeros_like(a)
  np.add.at(sums,dest,a[source])
  a[ids]=.37*a[ids]+.63*sums[ids]/div[:,None]
 order=np.argsort(a,axis=1)[:,-4:]
 return [{keys[j]:r[j] for j in idx if r[j]>.0001} for r,idx in zip(a,order)]
