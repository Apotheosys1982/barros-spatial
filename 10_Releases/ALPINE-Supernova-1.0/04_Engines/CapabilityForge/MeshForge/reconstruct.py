"""Offline TripoSR single-view candidate. No pose deformation or inferred rig."""
import os,sys,time,hashlib,gc,json,resource
from pathlib import Path
t=time.monotonic()
root=Path(__file__).resolve().parent
os.chdir(root)
os.environ.update(HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HUB_DISABLE_TELEMETRY='1',OMP_NUM_THREADS='3',OPENBLAS_NUM_THREADS='1',VECLIB_MAXIMUM_THREADS='2')
def offline(evt,args):
 if evt in ('socket.connect','socket.getaddrinfo','socket.sendto'): raise PermissionError('Local inference only')
sys.addaudithook(offline)
sys.path[:0]=['local/tripo','local/sf3d/mlx_port']
import torch,numpy as np,trimesh,xatlas
from PIL import Image
from scipy.ndimage import distance_transform_edt
from omegaconf import OmegaConf
from tsr.system import TSR
from tsr.utils import resize_foreground
from phase8_texture_baker import rasterize,get_mask,interpolate
torch.set_num_threads(3)
torch.set_num_interop_threads(1)
torch.manual_seed(1)
name=sys.argv[1] if len(sys.argv)>1 else 'rear'
assert name in ('rear','front','oblique','left')
path=Path('results')/name
path.mkdir(exist_ok=True)
inputfile=Path(name+'.png')
log=dict(input=hashlib.sha256(inputfile.read_bytes()).hexdigest(),view=name,device='cpu',threads=3,pythonSocketGuard=True,grid=160,bake=768,stages={})
def note(stage):
 log['stages'][stage]=dict(elapsed=time.monotonic()-t,peakRSS=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
 print(stage,log['stages'][stage],flush=True)
 (path/'metrics.json').write_text(json.dumps(log,indent=2))
def digest(f):
 with open(f,'rb') as h:return hashlib.file_digest(h,'sha256').hexdigest()
note('imports')
cfg=OmegaConf.load('local/checkpoints/config.yaml')
cfg.image_tokenizer.pretrained_model_name_or_path=str(root/'local/dino')
ckpt='local/checkpoints/model.ckpt'
assert digest(ckpt)=='429e2c6b22a0923967459de24d67f05962b235f79cde6b032aa7ed2ffcd970ee'
OmegaConf.resolve(cfg)
model=TSR(cfg)
model.load_state_dict(torch.load(ckpt,map_location='cpu',weights_only=True,mmap=True),assign=True)
model.eval()
model.renderer.set_chunk_size(4096)
gc.collect()
note('load')
im=Image.open(inputfile)
assert im.mode=='RGBA'
pixels=np.asarray(resize_foreground(im,.85),dtype=np.float32)/255.
im=Image.fromarray(np.uint8(255*(pixels[:,:,:3]*pixels[:,:,3:4]+.5*(1-pixels[:,:,3:4]))))
with torch.inference_mode():
 codes=model([im],device='cpu')
 note('triplanes')
 del model.image_tokenizer,model.backbone,model.tokenizer,model.post_processor
 gc.collect()
 mesh=model.extract_mesh(codes,True,resolution=log['grid'])[0]
 mesh.fix_normals()
 log.update(vertices=len(mesh.vertices),faces=len(mesh.faces),bounds=mesh.bounds.tolist(),watertight=mesh.is_watertight,components=int(mesh.body_count))
 mesh.export(str(path/'raw.glb'))
 np.save(path/'planes.npy',codes.numpy())
 note('mesh')
 mapping,faces,uv=xatlas.parametrize(np.array(mesh.vertices,dtype='f'),np.array(mesh.faces,dtype=np.uint32))
 pos=np.array(mesh.vertices[mapping],dtype='f')
 rast=rasterize(uv,faces,log['bake'])
 mask=get_mask(rast)
 loc=interpolate(pos,rast,faces)[mask]
 colors=model.renderer.query_triplane(model.decoder,torch.from_numpy(loc).float(),codes[0])['color'].numpy()
 assert np.isfinite(colors).all() and np.ptp(colors)>0.05
 tex=np.zeros((*mask.shape,3),dtype=np.uint8)
 tex[mask]=np.uint8(255*np.clip(colors,0,1))
 ix=distance_transform_edt(~mask,return_indices=True,return_distances=False)
 tex=tex[tuple(ix)]
 mat=trimesh.visual.material.PBRMaterial(name='TripoSR',baseColorTexture=Image.fromarray(tex),metallicFactor=0.,roughnessFactor=.83)
 out=trimesh.Trimesh(vertices=pos,faces=faces,vertex_normals=mesh.vertex_normals[mapping],visual=trimesh.visual.TextureVisuals(uv=uv,material=mat),process=False)
 # Convert TripoSR (+X sensor, +Z up) to glTF (+Z towards viewer, +Y up).
 out.apply_transform(np.eye(4)[[1,2,0,3]])
 target=path/'Supernova.glb'
 out.export(str(target))
 log.update(sha256=digest(target),bytes=target.stat().st_size,bakedPixels=int(mask.sum()))
 note('export')
