from pathlib import Path as P
import numpy as np,sys,json
def read(path):
 with open(path,'rb') as f:
  f.seek(12);n=int.from_bytes(f.read(4),'little');f.read(4);d=json.loads(f.read(n))
  a=d['accessors'][d['meshes'][0]['primitives'][0]['attributes']['POSITION']];v=d['bufferViews'][a['bufferView']]
  f.seek(28+n+v.get('byteOffset',0)+a.get('byteOffset',0))
  p=np.frombuffer(f.read(v['byteLength']),dtype='<f4').reshape(-1,3)
 return p,d
if __name__=='__main__':
 p,d=read('local/decoded/'+sys.argv[1]+'.glb')
 print(d['nodes'][:1],p.shape,p.min(0),p.max(0))
 for i in range(3):
  a=p[:,[0,1,2] if i==0 else [2,1,0] if i==1 else [0,2,1]]
  x,y,z=a.T; w,h=72,24
  g=np.histogram2d(y,x,bins=[h,w])[0]
  for r in g[::-1]:print(''.join(' .:-=+*#@'[min(8,int(np.log1p(a)))] for a in r))
