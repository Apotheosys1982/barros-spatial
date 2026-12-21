exec(open('src/geo.py').read())
o=load('rider')
o.data.transform(Matrix.Rotation(-math.pi/2,4,'Z'))
v=coords(o);v[:,2]-=min(v[:,2]);v*=1.785/max(v[:,2]);v[:,2]+=.034
for h in np.arange(.05,1.84,.05):
 p=v[(abs(v[:,2]-h)<.015)&(v[:,0]>0)]
 if not len(p):continue
 p=p[p[:,0].argsort()]
 cuts=np.where(np.diff(p[:,0])>.019)[0]+1
 def bounds(t):
  return '%d..%d(%d..%d)'%tuple((np.array([min(t[:,0]),max(t[:,0]),min(t[:,1]),max(t[:,1])])*1000).astype(int))
 print('%d'%(h*1000),*[bounds(q) for q in np.split(p,cuts) if len(q)>3])
for s in [1,-1]:
 for z in [.055,.09,.128,.185,.22]:
  p=v[(s*v[:,0]>0)&(abs(v[:,2]-z)<.022)]
  print('SOLE',s,z,p.min(0),p.max(0))
