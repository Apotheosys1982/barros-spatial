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
args=p.parse_args()
start=time.perf_counter()
root=Path(os.environ.get('REF_HOME','/tmp/solace9-ref'))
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
 params=dict(type='principled',base_color=col,anisotropic=float(m['anisotropy']))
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
sky=np.array([.54,.62,.82])+np.array([.42,.13,-.12])*(1.-np.abs(y))
sky=np.repeat(sky.astype('f4'),192,axis=1)
if not args.sun_only:shapes['sky']=dict(type='envmap',bitmap=mi.Bitmap(sky),scale=1.,sampling_weight=1.4)
def display(image,exposure):
 # Adapt output only, matching the project's HDR presentation. No shared radiance.
 c=np.maximum(image,0.)*[.91,1.,1.13]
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
for j,c in enumerate(cams):
 then=time.perf_counter()
 image=np.asarray(mi.render(world,sensor=j,seed=92,spp=args.spp)).copy()
 assert np.isfinite(image).all()
 pic=display(image,c['exposure'])
 name=c['id']
 target=Image.open(name+'-rt.png').convert('RGB').resize((pic.shape[1],pic.shape[0]))
 img=Image.fromarray(pic)
 img.save(name+'-'+args.suffix+'.png')
 def luma(z):
  return np.einsum("ijk,k->ij",np.array(z,dtype="f4"),[.2126,.7152,.0722])
 delta=np.abs(luma(img.resize((32,18)))-luma(target.resize((32,18))))
 result=dict(name=name,seed=92,resolution=list(pic.shape[1::-1]),elapsed=round(time.perf_counter()-then,3),mean_ref=luma(pic).mean(),mean_rt=luma(target).mean(),abs_mean_luma_32x18=delta.mean(),peak_rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
 print(result,flush=True)
 out['shots'].append(result)
 Path(args.suffix+'.json').write_text(json.dumps(out,indent=2))
