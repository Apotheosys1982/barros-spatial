"""Offline SF3D runner for the V0.2 high-definition rear reference only."""
from pathlib import Path
import os,sys,time,resource,json
from input import validate,sha
root=Path(__file__).resolve().parent
source=validate()
out=root/'results'
out.mkdir(exist_ok=True)
file=out/'Supernova.glb'
if file.exists():sys.exit('Keep existing candidate. Fork the revision before repeating.')
os.environ.update(HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HUB_DISABLE_TELEMETRY='1')
def deny(event,args):
    if event in ('socket.connect','socket.getaddrinfo','socket.sendto'):raise PermissionError('Offline inference only')
sys.addaudithook(deny)
port=root.parent/'MeshForge/local/sf3d/mlx_port'
sys.path.insert(0,str(port))
from PIL import Image
import mlx.core as mx
from mlx_sf3d import MLXStableFast3D
from finish_mesh_mlx import finish_mesh
import gc
mx.set_memory_limit(4500*1024**2)
mx.set_cache_limit(128*1024**2)
start=time.monotonic()
def sample(stage):
    print(json.dumps(dict(stage=stage,elapsed=time.monotonic()-start,peakRSS=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,peakMLX=mx.get_peak_memory())),flush=True)
model=MLXStableFast3D(port/'weights_mlx.safetensors')
sample('loaded')
with Image.open(source) as im: codes=model.image_to_scene_codes(im)
del model
gc.collect()
mx.clear_cache()
sample('encoded')
finish_mesh(codes,str(file),512)
sample('exported')
print('GLB',sha(file))
