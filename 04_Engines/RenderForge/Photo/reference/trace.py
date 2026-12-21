"""Independent light transport on the RF production snapshot. No lookup of RF lightmaps, probes or AO."""
from pathlib import Path
import json, os, sys, time, resource, hashlib, argparse
import numpy as np
from PIL import Image
import mitsuba as mi, drjit as dr
mi.set_variant('scalar_rgb')
dr.set_thread_count(int(os.environ.get('REF_THREADS',4)))
os.chdir(Path(__file__).parent)
p=argparse.ArgumentParser()
p.add_argument('shots',nargs='*')
p.add_argument('--spp',type=int,default=32)
p.add_argument('--depth',type=int,default=7)
p.add_argument('--scale',type=float,default=1.)
p.add_argument('--sun-only',action='store_true')
p.add_argument('--stratified',action='store_true')
p.add_argument('--suffix',default='ref')
p.add_argument('--no-normals',action='store_true')
p.add_argument('--tier',choices=['preview','development','qualification','facade'])
p.add_argument('--crop',type=int,nargs=4)
p.add_argument('--seed',type=int,default=113)
args=p.parse_args()
suite=json.loads(Path('suite.json').read_text())
start=time.perf_counter()
root=Path(os.environ.get('REF_HOME','.scratch'))
scene=json.loads(Path(os.environ.get('SNAPSHOT','snapshot.json')).read_text())
f=root/'canonical.bin'
assert hashlib.sha256(f.read_bytes()).hexdigest()==scene['geometryHash']
stream=np.memmap(f,dtype='u1',mode='r')
S=mi.ScalarTransform4f
T=mi.ScalarTransform3f
def buf(a,n=1,dtype='f4'):
 return np.frombuffer(stream,dtype=dtype,count=a[1],offset=a[0]).reshape(-1,n)
def rgb(c):
 return dict(type='rgb',value=[float(v) for v in c])
def srgb(x):
 return np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
def linear(x):
 return np.where(x<.0031308,x*12.92,1.055*x**(1/2.4)-.055)
def data(t):
 tex=scene['textures'][t['image']]
 b=buf(tex['data'],1,'u1').reshape(tex['h'],tex['w'],-1)
 return b.astype('f4')/255.
bitmaps={}
def mapped(t,a):
 uv=np.array(t['transform']).reshape(3,3).T
 if t['flip']:uv=np.array([[1,0,0],[0,-1,1],[0,0,1]])@uv
 wrap={1000:'repeat',1001:'clamp',1002:'mirror'}[t['wrapS']]
 a=np.ascontiguousarray(a,dtype='f4')
 key=wrap,uv.tobytes(),hashlib.sha256(a).digest()
 if key not in bitmaps:bitmaps[key]=mi.load_dict(dict(type='bitmap',bitmap=mi.Bitmap(a),to_uv=T(uv),wrap_mode=wrap,raw=True))
 return bitmaps[key]
def translate(m,hascolors):
 # Closed twelve-millimetre solids already have two interfaces. Avoid
 # doubling Fresnel from the old two-interface approximation on each face.
 if m.get('solar'):
  # Single closed slab equivalent of four interfaces and a neutral coating.
  # Effective surface reflectance ~.155. Two interfaces with .825
  # attenuation give R~.230 and T~.498 including multiple returns.
  # This proxy matches normal incidence only, not actual IOR or path at grazing.
  return dict(type='dielectric',int_ior=2.30,ext_ior=1.,specular_transmittance=rgb([.825]*3))
 if m['name']=='glass':return dict(type='dielectric',int_ior=m.get('ior',1.51),ext_ior=1.0)
 if (m['opacity']<.55 or m['transmission']>.3) and not m['alphaTest']:
  return dict(type='thindielectric',int_ior=m.get('ior',1.5))
 c=np.array(m['color'])
 a=m['map']
 if a:
  base=data(a)
  value=srgb(base[:,:,:3]) if a['space']=='srgb' else base[:,:,:3]
  col=mapped(a,np.clip(value*c,0,1))
 else:
  col=dict(type='mesh_attribute',name='vertex_color') if hascolors else rgb(np.clip(c,0,1))
 params=dict(type='principled',base_color=col,sheen=float(m.get('sheen',0)),anisotropic=float(m['anisotropy']))
 for attr,slot,val,channel,lim in [('roughness','roughnessMap','rough',1,.055),('metallic','metalnessMap','metal',2,0.)]:
  t=m[slot];factor=m[val]
  params[attr]=mapped(t,np.clip(data(t)[:,:,channel]*factor,lim,1)) if t and factor else max(lim,float(factor))
 norm=m['normalMap']
 if norm and not args.no_normals:
  n=data(norm)[:,:,:3]*2.-1
  n[:,:,:2]*=m.get('normalScale',[1.,1.])
  n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),.00001)
  params=dict(type='normalmap',normalmap=mapped(norm,.5*n+.5),bsdf=params)
 if m['side']==2:params=dict(type='twosided',bsdf=params)
 if m['alphaTest'] and a and base.shape[2]==4:params=dict(type='mask',opacity=mapped(a,(base[:,:,3]>=m['alphaTest']).astype('f4')),bsdf=params)
 return params
def combine(items,m):
 groups=[[],[],[],[],[]]
 count=0
 colored=False
 for node in items:
  g=scene['geometries'][node['geo']]
  pos=buf(g['position'],3);tot=len(pos)
  uv=buf(g['uv'],2) if 'uv' in g else np.zeros((tot,2),'f4')
  norm=buf(g['normal'],3) if 'normal' in g else None
  rgba=buf(g['color'],g['color'][1]//tot)[:,:3] if 'color' in g else None
  idx=buf(g['index'],1,'u4').ravel() if 'index' in g else np.arange(tot,dtype='u4')
  batch=node['batch'];i=batch['start']
  faces=idx[i:i+batch['count']].reshape(-1,3)
  if norm is None:
   norm=np.zeros_like(pos)
   tri=pos[faces]
   n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
   for j in range(3):np.add.at(norm,faces[:,j],n)
  for mat,color in node['list']:
   a=np.asarray(mat,dtype='f4').reshape(4,4).T
   t=a[:3,:3]
   if abs(np.linalg.det(t))<1e-12:continue
   world=np.einsum("ij,kj->ik",pos,t)+a[:3,3]
   normals=np.einsum("ij,jk->ik",norm,np.linalg.inv(t))
   normals/=np.maximum(np.linalg.norm(normals,axis=-1,keepdims=True),1e-12)
   if m['side']==1:normals*=-1.
   flip=(m['side']==1) != (np.linalg.det(t)<0)
   tri=(faces[:,::-1] if flip else faces)+count
   rgb=np.broadcast_to(np.array(m['color'],dtype='f4'),pos.shape)
   if rgba is not None:rgb=rgb*rgba;colored=True
   if color is not None:rgb=rgb*np.array(color,dtype='f4');colored=True
   count+=tot
   for ls,v in zip(groups,(world,normals,uv,tri,rgb)):ls.append(v)
 return [np.concatenate(ls) for ls in groups],colored

shapes={};groups={};omitted=[]
for node in scene['meshes']:
 m=scene['materials'][node['material']]
 if m['type']=='MeshBasicMaterial' and m['opacity']<1 and m['map'] and not m['alphaTest']:
  omitted.append(node['name']);continue
 groups.setdefault(node['material'],[]).append(node)
counts=[]
for mid,items in groups.items():
 m=scene['materials'][mid]
 if m['name']=='glass':
  zones=set(o['assembly'] for o in items)
  assert len(zones)==1
  m['solar']='windows' in zones and scene['cameras'][0].get('facade') is not None
 (pos,norm,uv,faces,col),colored=combine(items,m)
 if colored and m['map']:m['color']=col.mean(axis=0)
 prop=mi.Properties();prop['bsdf']=mi.load_dict(translate(m,colored))
 em=m.get('emission')
 if em and max(em)>0:
  prop['emitter']=mi.load_dict(dict(type='area',radiance=rgb(em),sampling_weight=.07))
 assert np.isfinite(pos).all() and np.isfinite(norm).all() and np.isfinite(uv).all()
 name='part%d'%mid
 mesh=mi.Mesh(name,len(pos),len(faces),prop,True,True)
 a=mi.traverse(mesh)
 for k,v in zip(('vertex_positions','vertex_normals','vertex_texcoords','faces'),(pos,norm,uv,faces)):a[k]=v.ravel()
 a.update()
 if colored and not m['map']:mesh.add_attribute('vertex_color',3,np.clip(col,0,1).ravel())
 shapes[name]=mesh
 counts.append([mid,m['name'],len(faces)])
print('Reference geometry',len(shapes),'groups',sum(v[2] for v in counts),'triangles',flush=True)
for i,l in enumerate(scene['lights']):
 pos=np.array(l['pos']);c=np.array(l['color'])*l['intensity']
 if l['intensity']==0:continue
 if l['type']=='DirectionalLight':
  light=dict(type='directional',direction=(l['aim']-pos).tolist(),irradiance=rgb(c))
 elif l['type']=='PointLight':light=dict(type='point',position=pos.tolist(),intensity=rgb(c))
 elif l['type']=='SpotLight':light=dict(type='spot',to_world=S.look_at(origin=l['pos'],target=l['aim'],up=[.01,0,1]),cutoff_angle=float(np.degrees(l['angle'])),intensity=rgb(c))
 else:continue
 # Importance sampling alters the chance of testing a light, not the emitted energy.
 light['sampling_weight']=1.55 if l['type']=='DirectionalLight' else max(.04,min(.45,.15*l['intensity']))
 shapes['light%d'%i]=light
# Independent incident radiance field, with the same sun retained as the directional emitter.
y=np.cos(np.linspace(0,np.pi,96))[:,None,None]
# Same external incident sky specified for the bake in ../bake.cpp, sampled here independently.
incident=scene.get('incident') or dict(sky=[.54,.62,.82],horizon=[.96,.75,.70])
zenith=np.array(incident['sky']);horizon=np.array(incident['horizon'])
sky=zenith+(horizon-zenith)*(1.-np.abs(y))
sky=np.repeat(sky.astype('f4'),192,axis=1)
if not args.sun_only:shapes['sky']=dict(type='envmap',bitmap=mi.Bitmap(sky),scale=1.,sampling_weight=1.4)
def display(image,exposure):
 # Adapt output only, matching the project's HDR presentation. No shared radiance.
 c=np.maximum(image,0.)*[.96,1.,1.035]
 high=np.max(c,axis=-1,keepdims=True)
 c*=np.where(high>1.5,(1.5+2.35*(1-np.exp((1.5-high)/2.35)))/np.maximum(high,1e-8),1.)
 v=c*(exposure/.6)@np.array([[.59719,.076,.0284],[.35458,.90834,.13383],[.04823,.01566,.83777]])
 v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081)
 v=v@np.array([[1.60475,-.10208,-.00327],[-.53108,1.10813,-.07276],[-.07367,-.00605,1.07602]])
 return np.rint(255*linear(np.clip(v,0,1))).astype('u1')
cams=[c for c in scene['cameras'] if not args.shots or c['id'] in args.shots]
assert cams
out={'build':scene['sourceHash'],'renderer':mi.__version__,'variant':mi.variant(),'threads':dr.thread_count(),'geometry':counts,'omitted':omitted,'settings':vars(args),'shots':[]}
for j,c in enumerate(cams):
 w,h=[round(c[k]*args.scale) for k in ['width','height']]
 tr=np.array(c['matrix']).reshape(4,4).T@np.diag([-1,1,-1,1])
 shapes['cam%d'%j]=dict(type='perspective',to_world=S(tr),fov=c['fov'],fov_axis='y',near_clip=c['near'],far_clip=c['far'],film=dict(type='hdrfilm',width=w,height=h,rfilter=dict(type='box')))
 if args.crop:
  x,y,cw,ch=args.crop;assert x>=0 and y>=0 and x+cw<=w and y+ch<=h
  shapes['cam%d'%j]['film'].update(crop_offset_x=x,crop_offset_y=y,crop_width=cw,crop_height=ch)
 if args.stratified:
  assert round(np.sqrt(args.spp))**2==args.spp
  shapes['cam%d'%j]['sampler']=dict(type='stratified',sample_count=args.spp)
world=mi.load_dict(dict(type='scene',integrator=dict(type='volpath',max_depth=args.depth,rr_depth=4),**shapes))
out['practical_clearance']=[]
for light in scene['lights']:
 if light['type'] not in ('PointLight','SpotLight'):continue
 # Distances to nearest geometry in opposite directions discriminate trapped lights.
 distances=[]
 for d in np.concatenate((np.eye(3),-np.eye(3))):
  h=world.ray_intersect(mi.Ray3f(mi.Point3f(light['pos']),mi.Vector3f(d)))
  distances.append([round(h.t,4), h.shape.id()] if h.is_valid() else None)
 out['practical_clearance'].append([light['pos'],distances])
out['setup_s']=round(time.perf_counter()-start,3)
print('Loaded',round(out['setup_s'],2),'seconds,',len(bitmaps),'maps',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,flush=True)
def luma(z):
 return np.einsum("ijk,k->ij",np.asarray(z,dtype='f4'),[.2126,.7152,.0722])
def diff(a,b):
 aa,bb=map(lambda z:Image.fromarray(z).resize((32,18)),(a,b))
 return {'coarse':float(abs(luma(aa)-luma(bb)).mean()),'fine':float(abs(luma(a)-luma(b)).mean())}
def snapshot(z,f):
 Image.fromarray(z).save(f)
def linear_stats(a,b):
 # Linear-light values before ACES/RGB display transformation. No registration or fitting.
 d=np.abs(a-b)
 return dict(mae_channels=d.mean((0,1)).tolist(),absolute_mean=float(d.mean()),p95=float(np.percentile(d,95)),avg_rt=float(b.mean()),avg_path=float(a.mean()))
for j,c in enumerate(cams):
 then=time.perf_counter()
 name=c['id'];rtfile=name+'-rt.png'
 img=Image.open(rtfile).convert('RGB')
 w,h=c['width'],c['height']
 raw=np.fromfile(root/(name+'.f16'),dtype='<f2').reshape(h,w,4)[::-1,:,:3].astype('f4')
 assert np.isfinite(raw).all() and raw.max()>0
 if args.crop:
  x,y,cw,ch=args.crop
  raw=raw[y:y+ch,x:x+cw]
  img=img.crop([x,y,x+cw,y+ch]);img.save(name+'-rt-crop.png')
 if args.tier:
  tier=suite['tiers'][args.tier]; assert (tier['w'],tier['h'])==(w,h)
  batches=tier['batches']
 else: batches=[args.spp]
 assert args.scale==1.
 target=np.array(img)
 result=dict(name=name,source=scene['sourceHash'],snapshot=scene['geometryHash'],camera=c,display_adapter_MAE=float(abs(display(raw,c['exposure']).astype('f4')-target).mean()),tier=args.tier,crop=args.crop,passes=[])
 spp=0;running=0;prev=None
 for i,n in enumerate(batches):
  seed=args.seed+1009*i+2017*j
  batch=np.asarray(mi.render(world,sensor=j,seed=seed,spp=n)).copy()
  assert np.isfinite(batch).all() and batch.shape==raw.shape
  running=(running*spp+batch*n)/(spp+n);spp+=n
  pic=display(running,c['exposure'])
  cur={'seed':seed,'batch':n,'spp':spp,'elapsed_s':round(time.perf_counter()-then,3),'display_rt':diff(pic,target),'linear_rt':linear_stats(running,raw)}
  roi=scene['condition'].get('roi')
  if roi and not args.crop:
   left,top,right,bottom=np.rint(np.array(roi)*[w,h,w,h]).astype(int)
   cut=np.s_[top:bottom,left:right]
   cur['roi']=dict(box=roi,linear=linear_stats(running[cut],raw[cut]),displayMae=diff(pic[cut],target[cut])['fine'],pathMean=float(luma(pic[cut]).mean()),browserMean=float(luma(target[cut]).mean()))
  if prev is not None:
   independent=display(batch,c['exposure'])
   stability=diff(independent,prev)
   cur.update(seed_comparison=stability,delta=diff(pic,prev),converged={k:v<=suite['convergence'][k] for k,v in stability.items()})
  prev=pic
  result['passes'].append(cur)
  print(name,cur,flush=True)
  stop=spp>=512 and all(all(q.get('converged',{'pending':False}).values()) for q in result['passes'][-2:])
  snapshot(pic,name+'-'+(args.suffix.removeprefix(name+'-') if stop or i==len(batches)-1 else 'at-'+str(spp))+'.png')
  if stop:break
 # Keep compact diagnostic float summaries. Raw buffers are scratch-only.
 low=np.stack([np.array(Image.fromarray(a[:,:,k]).resize((32,18))) for a in (raw,running) for k in range(3)])
 np.savez_compressed(name+'-linear.npz',runtime=low[:3],independent=low[3:])
 result['peak_rss']=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
 out['shots'].append(result)
 Path(args.suffix+'.json').write_text(json.dumps(out,indent=2))
