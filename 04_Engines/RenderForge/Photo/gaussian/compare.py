"""Compare exact sensor inputs and induced discrepancies, separately from art review."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

root=Path(__file__).resolve().parent
proof=root/'proof'
ref=root.parent/'reference'
evidence=json.loads((proof/'runtime.json').read_text())
job=json.loads((ref/'orchard-path.json').read_text())['shots'][0]
camera=job['camera']
assert [camera[k] for k in ('id','pos','aim','fov')]==evidence['views'][0]
w,h=camera['width'],camera['height']
def picture(f):
 im=Image.open(f).convert('RGB')
 assert im.size==(w,h)
 return np.array(im,dtype='f')
modes=['off','mesh','gaussian','hybrid']
images={k:picture(proof/f'preview-{k}.png') for k in modes}
region=np.maximum.reduce([abs(pic-images['off']).max(axis=2) for pic in images.values()])>2
assert region.sum()>1000
trace=picture(ref/'orchard-path.png')
native=picture(ref/'orchard-rt.png')
linear=np.load(ref/'orchard-linear.npz')['independent']
def score(k):
 hdr=np.fromfile(proof/f'preview-{k}.f16',dtype='<f2').reshape(h,w,4)[::-1,:,:3].astype('f4')
 assert np.isfinite(hdr).all() and hdr.max()>0
 reduced=np.stack([np.array(Image.fromarray(hdr[:,:,i]).resize((32,18))) for i in range(3)])
 diff=abs(trace-images[k])
 return dict(masked_rgb_mae=float(diff[region].mean()),display_rgb_mae=float(diff.mean()),linear_32x18_mae=float(abs(reduced-linear).mean()))
report=dict(test_build=evidence['build']['hash'],independent_source=job['source'],geometry=job['snapshot'],matches=job['source']==evidence['build']['hash'],renderer='Mitsuba on explicit tree geometry',spp=job['passes'][-1]['spp'],seed_stability=job['passes'][-1].get('converged'),pixels=int(region.sum()),camera=evidence['views'][0],mesh_rt_difference=float(abs(native-images['mesh']).mean()),results={k:score(k) for k in modes})
print(report)
(proof/'comparison.json').write_text(json.dumps(report,indent=2))
