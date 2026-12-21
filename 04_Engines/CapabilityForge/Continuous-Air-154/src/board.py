from pathlib import Path as P
import json,sys,numpy as np,subprocess
from scipy.spatial import cKDTree
def xyz(k):
 f=P('masters/'+k+'.glb')
 raw=f.read_bytes()
 n=int.from_bytes(raw[12:16],'little')
 d=json.loads(raw[20:20+n])
 def buf(i,cols):
  a=d['accessors'][i];v=d['bufferViews'][a['bufferView']]
  return np.frombuffer(raw,dtype='<f4',count=cols*a['count'],offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,cols)
 p=buf(0,3).astype(float);u,v=(buf(2,2).clip(0,.99999)*768).astype(int).T
 im=P('local/'+k+'.rgb')
 if not im.exists():subprocess.run(['node','src/tex.cjs',k],check=True)
 rgb=np.fromfile(im,dtype='uint8').reshape(768,768,3)[v,u].astype(float)
 return p,rgb
def norm(v):return v/np.linalg.norm(v)
def pc(a):return np.linalg.eigh(np.cov(a.T))[1]
def centre(a):return (a.max(0)+a.min(0))/2
def align(k):
 p,c=xyz(k)
 r,g,b=c.T
 aqua=(g>100)&(b>110)&(g>1.36*r)&(g>.64*b)
 low=(p[:,1]<p[:,1].min()+np.ptp(p[:,1])*.32)
 a=p[low&aqua]
 print(k,'samples',len(a))
 if len(a)<24:a=p[low]
 z=pc(a)[:,-1]
 if z[np.argmax(abs(z))]>0:z=-z
 proj=a@z
 tips=np.stack([centre(a[proj<proj.min()+.07]),centre(a[proj>proj.max()-.07])])
 z=norm(tips[1]-tips[0]);o=tips.mean(0)
 roi=low&(abs((p-o)@z)>np.linalg.norm(tips[1]-tips[0])*.33)
 x=pc((p-o)[roi]-np.outer((p-o)[roi]@z,z))[:,-1]
 if np.cross(z,x)[1]<0:x=-x
 y=norm(np.cross(z,x))
 x=norm(np.cross(y,z))
 # Robust height and lateral location at the fixed central deck section
 d=(p-o)@np.array([x,y,z]).T
 w=np.linalg.norm(tips[1]-tips[0]);candidates=(abs(d[:,0])<.16*w)&(abs(d[:,2])<.43*w)&(d[:,1]>-.18*w)&(d[:,1]<.14*w)
 lowY=np.percentile(d[candidates,1],1)
 surface=d[candidates&(d[:,1]<lowY+.023*w)]
 if len(surface)>25:
  y2=pc(surface)[:,0]
  if y2[1]<0:y2*=-1
  if y2[1]>.90:
   y=norm(y2@np.array([x,y,z]));x=norm(np.cross(y,z));z=norm(np.cross(x,y))
 basis=np.array([x,y,z])
 d=(p-o)@basis.T
 x0=centre(d[roi,0]);y0=np.percentile(d[candidates,1],.35)
 z0=centre(d[roi,2]);s=1.58/np.ptp(d[roi,2])
 offset=o+np.array([x0,y0,z0])@basis
 m=(p-offset)@basis.T*s
 orange=(r>g*1.5)&(r>b*1.6)&(r>100)
 print('bounds',m.min(0).round(2),m.max(0).round(2),'tips',tips.round(2).tolist(),'orange top',np.mean(m[orange&(m[:,1]>m[:,1].max()-.21)],axis=0).round(2))
 print('floor',len(surface),'norm',y.round(3),'deck',np.percentile(m[roi,1],[1,50,98]).round(3))
 return dict(origin=offset.tolist(),axes=basis.tolist(),scale=s)
if __name__=='__main__':
 for k in sys.argv[1:]:
  result=align(k)
  P('proof/'+k+'-frame.json').write_text(json.dumps(result,indent=2))
