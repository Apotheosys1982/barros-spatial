# Adapt each reconstruction once, in its own deck frame. Do not rescale by crouch height.
from fit import *
import hashlib
targets={}
for k in ['M01','S01','M02','S02']:
 path='lab/atlas/'+k+'.glb'
 p,d=read(path)
 a=world(p,registration(k))
 x,y,z=a.T
 sign=1 if k[0]=='M' else -1
 free=(y>.76)&(z*sign>.55)
 assert free.sum()>24
 hand=a[free].mean(0)
 # Glove extends down beyond the heel rail between the bindings.
 glove=(abs(z)<.18)&(z*sign<0)&(x<-.11)&(y>.079)&(y<.153)
 assert glove.sum()>5
 grip=np.median(a[glove],0)
 print(k,'free',hand.round(3),'grip',grip.round(3))
 targets[k]=dict(source=hashlib.sha256(P('archive/'+k+'.glb').read_bytes()).hexdigest(),hand=hand.round(5).tolist(),grip=grip.round(5).tolist())
 if k.endswith('02'):continue
 # Refit deck, boots and glove together with falloff into the outerwear.
 t=np.clip((y-.09)/.39,0,1);t*=t*(3-2*t)
 body=x.copy()
 # Match deck to the fixed runtime rail spacing. Smooth out depth exaggeration.
 cx,s=(.008,.53) if sign>0 else (.052,.62)
 x[:]=(body-cx)*(s+(.91-s)*t)
 y[:]*=.83
 raw=bytearray(P(path).read_bytes())
 v=d['bufferViews'][d['accessors'][0]['bufferView']]
 pos=np.frombuffer(raw,dtype='<f4',count=p.size,offset=28+int.from_bytes(raw[12:16],'little')+v['byteOffset']).reshape(-1,3)
 pos[:]=a
 P(path).write_bytes(raw)
P('lab/src/heel-targets.json').write_text(json.dumps(targets,indent=2))
