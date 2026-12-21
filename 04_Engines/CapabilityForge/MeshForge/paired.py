"""Rebake authentic front and rear colors onto the untouched neural front-view surface."""
from pathlib import Path
import numpy as np,trimesh,json,sys,hashlib
from PIL import Image
from scipy.ndimage import distance_transform_edt,map_coordinates
sys.path.insert(0,'local/sf3d/mlx_port')
from phase8_texture_baker import rasterize,get_mask,interpolate
res=1024
folder=Path('results/paired')
folder.mkdir(exist_ok=True)
m=trimesh.load('results/front/Supernova.glb',force='mesh',process=False)
v=m.vertices.astype('f')
f=m.faces
r=rasterize(m.visual.uv.astype('f'),f,res)
mask=get_mask(r)
p=interpolate(v,r,f)[mask]
n=interpolate(m.vertex_normals.astype('f'),r,f)[mask]
height=(v[:,1].max()-p[:,1])/np.ptp(v[:,1])
old=np.array(m.visual.material.baseColorTexture.convert('RGB').resize((res,res)),dtype='f')[mask]
def sample(name,sign):
 src=np.array(Image.open(name+'.png'),dtype=np.float32)
 ok=(src[:,:,3]>246)&(src[:,:,:3].mean(2)<173)&(src[:,:,:3].min(2)<74)
 rows,cols=np.where(ok)
 yi=np.interp(height,[0,.145,.212,.493,.85,1],[rows.min(),45,62,133,218,rows.max()])
 xi=(cols.min()+cols.max())*.5+sign*p[:,0]*np.ptp(cols)/np.ptp(v[:,0])
 nearest=distance_transform_edt(~ok,return_indices=True,return_distances=False)
 filled=src[tuple(nearest)]
 return np.stack([map_coordinates(filled[:,:,k],(yi,xi),order=1,mode='nearest') for k in range(3)],axis=-1)
front=sample('front',1);rear=sample('rear',-1)
# Rear normals map to rear authority. Grazing views retain the original inference as a blend.
a=np.clip(.5+n[:,2]*1.9,0,1)[:,None]
ratio=np.clip(.50+np.abs(n[:,2])*.56,.50,.96)[:,None]
color=(front*a+(1-a)*rear)*ratio+old*(1-ratio)
tex=np.zeros((res,res,3),dtype=np.uint8)
tex[mask]=np.clip(color,0,255).astype('uint8')
idx=distance_transform_edt(~mask,return_indices=True,return_distances=False)
m.visual.material.baseColorTexture=Image.fromarray(tex[tuple(idx)])
m.visual.material.name='Supernova • reference transfer'
path=folder/'Supernova.glb'
m.export(str(path))
m2=trimesh.load(path,force='mesh',process=False)
assert np.array_equal(m2.faces,f) and np.allclose(m2.vertices,v,atol=1e-7)
report={'geometry':'front','motion':'unrigged','pixels':int(mask.sum()),'resolution':res,'maxCoordinateChange':float(abs(m2.vertices-v).max()),'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
(folder/'metrics.json').write_text(json.dumps(report,indent=2))
print(report)
