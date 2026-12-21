"""PoseAtlas board frame + surface-following interpolation weights.
Controls are annotated at the two orthographic views in cm (nose,up,toe).
The weights are intrinsic to each reconstructed mesh. No inter-mesh vertex indexing."""
import json,sys,numpy as np
from pathlib import Path as P
from scipy.spatial.transform import Rotation
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags
from section import read
def load(s):return json.loads(P(s).read_text())
def registration(k):
 f=load('proof/'+k+'-frame.json')
 opt=load('src/overrides.json').get(k,{})
 rot=Rotation.from_euler('ZXY',[opt.get('bank',0),opt.get('pitch',0),np.pi if opt.get('flip') else 0])
 return dict(origin=f['origin'],basis=(rot.as_matrix()@np.array(f['axes'])*f['scale']).tolist())
def world(p,reg):return (p-np.array(reg['origin']))@np.array(reg['basis']).T
def weights(k,reg,handles):
 f='lab/atlas/'+k+'.glb'
 p,d=read(f);p=world(p,reg)
 raw=P(f).read_bytes();v=d['bufferViews'][d['accessors'][3]['bufferView']]
 tri=np.frombuffer(raw,dtype='<u4',count=d['accessors'][3]['count'],offset=28+int.from_bytes(raw[12:16],'little')+v.get('byteOffset',0)).reshape(-1,3)
 # Weld UV island boundaries while diffusing controls across the surface.
 _,idx=np.unique(np.round(p,5),axis=0,return_inverse=True);idx=idx.flatten()
 a,b=idx[tri.flatten()],idx[np.roll(tri,1,axis=1).flatten()]
 size=idx.max()+1
 A=coo_matrix((np.ones(len(a)),(a,b)),shape=(size,size)).tocsr()
 A=A+A.T;A=diags(1/np.maximum(1,np.asarray(A.sum(axis=1)).ravel()))@A
 h=np.array(handles)
 links=[(0,1),(0,4),(1,2),(2,3),(4,5),(5,6),(1,4),(1,7),(4,7),(7,8),(7,9),(8,10),(9,11)]
 seed=np.zeros((len(p),13))
 for l,r in links:
  delta=h[r]-h[l]
  t=np.clip(((p-h[l])@delta)/max(.00001,delta@delta),0,1)[:,None]
  d=np.linalg.norm(p-h[l]-t*delta,axis=1)
  w=(.071/(.071+d))**4
  seed[:,l]+=w*(1-t[:,0]);seed[:,r]+=w*t[:,0]
 for i,a in enumerate(h):
  dist=np.linalg.norm(p-a,axis=1)
  seed[:,i]+=np.exp(-.5*(dist/(.111 if i==0 else .076))**2)*.11
 # Frozen deck and binding zone, smooth falloff through boot cuffs.
 seed/=seed.sum(1,keepdims=True)
 floor=np.clip((.29-p[:,1])/.155,0,1);floor=floor*floor*(3-2*floor)
 seed*=1-floor[:,None];seed[:,12]=floor
 _,first=np.unique(idx,return_index=True);source=seed[first];w=source
 for i in range(48):w=.035*source+.965*(A@w)
 w=w[idx];w[:,10:13]=np.stack([np.zeros(len(p)),np.zeros(len(p)),w[:,10:13].sum(1)],axis=-1)
 w[p[:,1]<.125]=np.eye(13)[12]
 sort=np.argsort(-w,axis=1)[:,:4];wt=np.take_along_axis(w,sort,axis=1);wt/=wt.sum(1,keepdims=True)
 np.column_stack((sort,np.rint(wt*255))).astype('uint8').tofile('lab/atlas/'+k+'.bin')
 print(k,len(p),p.min(0).round(2),p.max(0).round(2))
if __name__=='__main__':
 pts=load('src/points.json')
 imports=[];vals=[]
 for k,markers in pts.items():
  assert len(markers)==12
  reg=dict(origin=[0,0,0],basis=np.eye(3).tolist())
  reg['handles']=[[x/100,y/100,-z/100] for z,y,x in markers]
  if len(sys.argv)==1 or k in sys.argv[1:]:weights(k,reg,reg['handles'])
  # Body-to-equipment size varies across independent reconstructions.
  if k in ('G02','P03'):
   def balance(x,y,z):
    if k=='P03':return [x-.175*max(0,y-.165),y,z]
    t=min(1,max(0,(y-.2)/.35));t=t*t*(3-2*t)
    return [x*(1-.24*t)+.127*t,y-.24*max(0,y-.24),z*(1-.24*t)-.068*t]
   reg['handles']=[balance(*h) for h in reg['handles']]
   reg['balance']=k
  P('proof/'+k+'-fit.json').write_text(json.dumps(reg))
  imports.append(f"import {k} from '../atlas/{k}.glb'\nimport w{k} from '../atlas/{k}.bin'")
  vals.append(k+':{bytes:'+k+',weights:w'+k+',fit:'+json.dumps(reg)+'}')
 P('lab/src/heels.js').write_text('\n'.join(imports)+'\nexport default {\n'+',\n'.join(vals)+'\n}\n')
