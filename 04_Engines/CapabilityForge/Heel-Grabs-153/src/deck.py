from fit import *
for k in sys.argv[1:]:
 path='lab/atlas/'+k+'.glb'
 p,d=read(path)
 # Align with the elongated axis and fit a plane to the lowermost samples.
 z=np.array(load('proof/'+k+'-frame.json')['axes'][2])
 z[1]=0;z/=np.linalg.norm(z)
 up=np.array([0.,1.,0.])
 for i in range(3):
  x=np.cross(up,z);x/=np.linalg.norm(x);z=np.cross(x,up)
  a=p@np.stack([x,up,z]).T
  cells=np.round(a[:,[0,2]]*32).astype(int)
  idx=a[:,1].argsort()
  idx=idx[np.unique(cells[idx],axis=0,return_index=True)[1]]
  low=idx[a[idx,1]<a[:,1].min()+.033]
  up=np.linalg.eigh(np.cov(p[low].T))[1][:,0]
  if up[1]<0:up=-up
 x=np.cross(up,z);x/=np.linalg.norm(x);z=np.cross(x,up)
 m=np.stack([x,up,z])
 a=p@m.T
 board=a[a[:,1]<a[:,1].min()+.10]
 offset=(np.max(board,0)+np.min(board,0))/2
 offset[1]=board[:,1].min()
 scale=1.58/np.ptp(board[:,2])
 reg=dict(origin=(offset@m).tolist(),axes=m.tolist(),scale=scale)
 P('proof/'+k+'-frame.json').write_text(json.dumps(reg,indent=2))
 print(k,up,'width',np.ptp(board[:,0])*scale)
