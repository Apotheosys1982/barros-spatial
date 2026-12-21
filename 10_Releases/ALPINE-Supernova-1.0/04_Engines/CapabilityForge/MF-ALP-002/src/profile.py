# Extract geometric levels from decoded studio surfaces without resizing or editing artwork
from pathlib import Path
import numpy as np,sys,json
for name in sys.argv[1:]:
 key,ang=name.split(':')
 with open('local/decoded/'+key+'.glb','rb') as f:
  f.seek(12);n=int.from_bytes(f.read(4),'little');f.read(4);d=json.loads(f.read(n))
  a=d['accessors'][d['meshes'][0]['primitives'][0]['attributes']['POSITION']];v=d['bufferViews'][a['bufferView']]
  f.seek(28+n+v['byteOffset'])
  p=np.frombuffer(f.read(v['byteLength']),dtype='f').reshape(-1,3)
 x=p[:,0];y=-p[:,2];z=p[:,1];rad=np.deg2rad(int(ang))
 q=np.stack((x*np.cos(rad)+y*np.sin(rad),x*np.sin(rad)-y*np.cos(rad),z),axis=-1)
 print(name,np.round(np.ptp(q,axis=0),3))
 q=(q-q.min(0))/np.ptp(q,axis=0)-[.5,.5,0]
 for h in [.03,.08,.15,.23,.32,.42,.52,.64,.76,.86,.95]:
  l=q[np.abs(q[:,2]-h)<.009]
  if len(l)<5:continue
  bins=np.histogram(l[:,0],bins=66,range=(-.5,.5))[0]
  print('%2d'%(100*h),''.join('#' if x else ' ' for x in bins),'%2d %2d'%(l[:,1].min()*100,l[:,1].max()*100))
