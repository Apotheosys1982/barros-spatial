import sys,os
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
sys.path.insert(0,str(root/'local/sf3d/mlx_port'))
from PIL import Image
import mlx.core as mx
from mlx_sf3d import MLXStableFast3D
import finish_mesh_mlx as finish
mx.set_memory_limit(4500*1024**2)
mx.set_cache_limit(128*1024**2)
print(mx.device_info(),flush=True)
im=Image.open('rear.png')
assert im.mode=='RGBA' and im.getextrema()[3][0]==0
weights=root/'local/sf3d/mlx_port/weights_mlx.safetensors'
assert not (root/'results/SF3D.glb').exists()
model=MLXStableFast3D(weights)
codes=model.image_to_scene_codes(im)
del model
mx.clear_cache()
finish.finish_mesh(codes,'results/SF3D.glb',512)
print('Peak MLX bytes',mx.get_peak_memory())
