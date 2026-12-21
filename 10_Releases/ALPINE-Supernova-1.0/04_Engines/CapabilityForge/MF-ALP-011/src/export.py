from lock import *
import struct
imports=[];vals=[]
def pack(k,q,t):
 d,b,view=chunks(k)
 def buf(i,ty='i1',n=3):return np.frombuffer(view(d['accessors'][i]['bufferView']),dtype=ty).reshape(-1,n)
 buf(0,'<f4')[:]=q
 _,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.flatten()
 face=np.cross(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]])
 n=np.zeros_like(q)
 for j in t.T:np.add.at(n,inv[j],face)
 n=n[inv];n/=np.maximum(1e-10,length(n)[:,None])
 tangent=buf(2,n=4)
 basis=np.array(load('../MF-ALP-010/proof/'+k+'-fit.json')['basis'])
 v=tangent[:,:3]@basis.T
 v-=n*(n*v).sum(1)[:,None]
 v/=np.maximum(1e-10,length(v)[:,None])
 buf(1,n=4)[:,:3]=np.rint(n*127)
 tangent[:,:3]=np.rint(v*127)
 d['accessors'][0].update(min=q.min(0).tolist(),max=q.max(0).tolist())
 header=json.dumps(d,separators=(',',':')).encode()
 header+=b' '*(-len(header)%4)
 raw=struct.pack('<4sIII4s',b'glTF',2,len(header)+len(b)+28,len(header),b'JSON')+header+struct.pack('<I4s',len(b),b'BIN\0')+b
 P('lab/atlas/'+k+'.glb').write_bytes(raw)
def metrics(k,p,c,h,w):
 d=measure(k,p,c,h,w);f,_=plate(p)
 return dict(hood=hood_width(p,c,h),gloves=[fit[2].tolist() if (fit:=glove_proxy(p,c,h,w,i)) and fit[3].sum()>680 else None for i in [3,6]],shellRadius=d['s'][3],deckWidth=f[4]-f[3],bootSection=d['boots'][:,1,0].tolist(),bootZ=d['boots'][:,0,2].tolist(),links=length(L@h).tolist(),garment=clothing(p,c,h,w)[0].tolist(),height=np.ptp(p[:,1]))
report={}
for k in keys:
 p,c,h,t,w=mesh(k)
 old=metrics(k,p,c,h,w)
 reg=load('../MF-ALP-010/proof/'+k+'-fit.json')
 if k!='P06':
  q=np.load('local/'+k+'.npy').astype('f')
  pack(k,q,t)
  h2=np.load('local/'+k+'.npz')['h']
  reg=dict(origin=[0,0,0],basis=np.eye(3).tolist(),handles=h2.tolist())
  P('proof/'+k+'-fit.json').write_text(json.dumps(reg))
  q,d=read('lab/atlas/'+k+'.glb')
  new=metrics(k,q,c,h2,w)
 else:
  assert (root/'P06.glb').read_bytes()==P('lab/atlas/P06.glb').read_bytes()
  new=old
 report[k]=dict(before=old,after=new)
 print(k, np.round([new['shellRadius'],new['deckWidth'],*new['bootSection'],*new['garment'][:2],old['height'],new['height']],3))
 imports.append(f"import {k} from '../atlas/{k}.glb'\nimport w{k} from '../atlas/{k}.bin'")
 vals.append(k+':{bytes:'+k+',weights:w'+k+',fit:'+json.dumps(reg)+'}')
P('lab/src/bank.js').write_text('\n'.join(imports)+'\nexport default {\n'+',\n'.join(vals)+'\n}\n')
P('proof/measurements.json').write_text(json.dumps(report,indent=1,default=float))
