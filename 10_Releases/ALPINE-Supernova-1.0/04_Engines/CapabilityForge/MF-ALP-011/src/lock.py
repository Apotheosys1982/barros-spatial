"""Derive Blender corrective fields from the unmodified PA10 projections."""
from deck import *
sys.path.insert(0,'../../MotionForge')
from identity_lock import solve,fall,diffuse

root=P('../MF-ALP-010/lab/atlas')
def chunks(k):
 raw=(root/(k+'.glb')).read_bytes();ofs=int.from_bytes(raw[12:16],'little')+20
 d=json.loads(raw[20:ofs]);bin=bytearray(raw[ofs+8:])
 def view(i):
  v=d['bufferViews'][i];j=v.get('byteOffset',0)
  return memoryview(bin)[j:j+v['byteLength']]
 return d,bin,view

a=np.eye(12)
shoulders=(a[4]+a[1])*.5
across=a[4]-a[1]
L=np.array([across,shoulders-a[7],a[0]-shoulders,a[1]-a[2],a[4]-a[5],a[2]-a[3],a[5]-a[6],
            a[7]-.32*across-a[8],a[7]+.32*across-a[9],a[8]-a[10],a[9]-a[11]])
def palette(c,p):
 r,g,b=c.T;body=p[:,1]>.31
 return np.stack([np.median(c[body&mask],axis=0) for mask in ((r>1.45*g)&(r>1.7*b)&(r>100),(b>r*1.65)&(b>g*1.55)&(b>85),(g>1.3*r)&(b>r*1.3)&(g>100)&(g>b*.72))])

def glove_proxy(p,c,h,w,i):
 # robust axes from distal forearm; thickness from glove center slab
 v=unit(h[i]-h[i-1])
 d=p-h[i]
 mask=(c.max(1)<95)&(w[:,i]>.24)&(length(d)<.16)&(abs(d@v)<.107)
 if mask.sum()<35:return
 a=p[mask];o=midpoints(a)
 _,_,ax=np.linalg.svd(a-o,full_matrices=False)
 spans=np.array([span((a-o)@u) for u in ax])
 return o,ax,spans,mask

def hood_width(p,c,h):
 r,g,b=c.T
 up=unit(shoulders@h-h[7]);R=p-shoulders@h
 mask=(r>1.5*b)&(r>1.4*g)&(r>112)&(R@up>-.04)&(length(R)<.32)&(length(p-h[0])>.16)
 return span(R[mask]@unit(across@h))
def process(k,master,anchor):
 p,c,h,t,w=mesh(k)
 _,_,_,A,idx=asset(k)
 def smooth(d,n=8):return diffuse(d,A,idx,n)
 d=measure(k,p,c,h,w);s=d['s'];boots=d['boots']
 f,sy=plate(p);x,y,z=p.T
 dims,masks,shell=clothing(p,c,h,w)
 eq=p.copy()
 # Preserve rocker, cant and tips, remap lateral deck width and boot stations.
 target=master['plate'];width=target[4]-target[3]
 bootScale=(.307/boots[:,1,0]).clip(.57,1.1)
 shoe=(z>0).astype(int)
 offset=boots[1-shoe,0,0]
 shoeX=(x-offset)*bootScale[1-shoe]-.009
 onDeck=fall(sy,.022,.125)
 eq[:,0]=onDeck*((x-f[3:].mean())*width/(f[4]-f[3])+target[3:].mean())+(1-onDeck)*shoeX
 eq[:,2]=np.interp(z,[-.79,boots[1,0,2],0,boots[0,0,2],.79],[-.79,-.27,0,.34,.79])
 nearFoot=fall(sy,.135,.40)
 pins={10:anchor[10],11:anchor[11]}
 if k=='I01':pins[3]=h[3] # fingers share the deck deformation
 if k=='P05':pins[6]=h[6]
 # Flexion shortens spine and occludes the gripping hand. Allow higher uncertainty.
 lengths=length(L@anchor)
 lengths[[1,2,5,6,7,8]]=[.49,.235,.335,.335,.40,.40]
 lengths[9:]=lengths[9:].mean()
 sigma=np.array([.014,.025,.024,.018,.018,.027,.027,.027,.027,.018,.018])
 if k=='G02':sigma[[6,8]]=.075
 new=solve(h,L,lengths,sigma,[.047,.045,.057,.058,.045,.057,.058,.052,.06,.06,1,1],pins)
 delta=new-h
 anatomy=smooth(w@delta[:10],12)
 # Tailor across the chest in local shoulder/spine coordinates. Exclude arm outliers.
 up=unit(shoulders@h-h[7]);face=unit(np.cross(up,across@h));side=unit(np.cross(face,up))
 v=p-h[7];v=v-np.outer(v@up,up)
 confidence=(dims[:2]>.26)&(dims[:2]<.60)
 gain=np.where(confidence,np.clip(np.array([.425,.376])/dims[:2]-1,-.16,.16),0)
 mask=fall(length(v),.21,.355)*fall(abs((p-h[7])@up-.245),.23,.395)
 fabric=(np.outer(v@side,side)*gain[0]+np.outer(v@face,face)*gain[1])*mask[:,None]
 for j,(lo,hi,rad) in enumerate([(8,10,.2),(9,11,.2),(1,2,.165),(4,5,.165)]):
  if dims[j+2]<.1:continue
  axis=unit(h[hi]-h[lo]);v=p-(h[lo]+h[hi])/2;along=v@axis
  vec=v-np.outer(along,axis)
  vec-=midpoints(vec[masks[j]])
  gate=fall(length(vec),rad*.58,rad*.96)*fall(abs(along),.105,.245)
  fabric+=vec*gate[:,None]*np.clip(rad/dims[j+2]-1,-.14,.13)
 # Align width of the orange collar without flattening the hood.
 neck=p-shoulders@h
 reach=fall(length(neck),.175,.32)*fall(abs(neck@up-.04),.08,.19)
 fabric+=reach[:,None]*np.outer(neck@side,side)*np.clip(master['hood']/hood_width(p,c,h)-1,-.145,.145)
 fabric=smooth(fabric,7)
 gloveFit={}
 # Preserve the glove as a single volume through the distal cuff.
 for i in (3,6):
  if i in pins:continue
  glove=fall(length(p-h[i]),.116,.205)*np.clip(w[:,i]*2,0,1)
  anatomy+=glove[:,None]*(delta[i]-anatomy)
  fabric*=1-glove[:,None]
  fit=glove_proxy(p,c,h,w,i)
  if fit and fit[3].sum()>680:
   origin,axes,spans,_=fit
   # Modest isotropic change about the palm, not individual fingers.
   ratio=np.clip(np.sqrt(.18*.148/(spans[0]*spans[1])),.83,1.09)
   gloveFit[i]=(origin,ratio)
   fabric+=smooth((p-origin)*(ratio-1)*(fall(length(p-origin),.14,.245)*np.clip(w[:,i]*2,0,1))[:,None],3)
 # Helmet + goggles scale as a unit, fading into the hood.
 helmet=fall(length(p-s[:3]),.178,.26)[:,None]
 hard=delta[0]+(p-s[:3])*(master['radius']/s[3]-1)
 equipment=smooth((eq-p)*nearFoot[:,None],3)+helmet*(hard-anatomy-fabric)
 equipment-=nearFoot[:,None]*(anatomy+fabric)
 if k=='P06':
  for u in (anatomy,fabric,equipment):u.fill(0)
  new=h
 fields=np.stack([smooth(u,0) for u in (anatomy,fabric,equipment)])
 pb=p+fields.sum(0)
 assert np.isfinite(pb).all()
 data,_,view=chunks(k)
 for i,j in enumerate(data['images']):
  P(f'local/{k}-{i}.'+('png' if 'png' in j['mimeType'] else 'jpg')).write_bytes(view(j['bufferView']))
 uv=np.frombuffer(view(data['accessors'][3]['bufferView']),dtype='<f4').reshape(-1,2)
 np.savez('local/'+k+'.npz',p=p,t=t,uv=uv,fields=fields,h=new)
 # Measure local translation of authored cuff at the actual deformed mesh.
 ratios=((palette(c,p)*0+master['color'])/np.maximum(8,palette(c,p)))**1.95
 o,ratio=gloveFit.get(3,(h[3],1.))
 return dict(pivot=o.tolist(),scale=ratio,gains=ratios.clip(.75,1.34).round(4).tolist(),right=(new[3]-h[3]).tolist())
if __name__=='__main__':
 p,c,h,t,w=mesh('P06')
 master=dict(hood=hood_width(p,c,h),plate=plate(p)[0],radius=measure('P06',p,c,h,w)['s'][3],color=palette(c,p))
 info={k:process(k,master,h) for k in keys}
 P('lab/src/identity.json').write_text(json.dumps(info,indent=1,allow_nan=False))
