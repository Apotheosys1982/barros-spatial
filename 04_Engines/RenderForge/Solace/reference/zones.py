"""Compare corresponding regions using byte luma, with boxes defined in 640 by 360 film."""
from pathlib import Path
from PIL import Image
import numpy as np
import json, os
os.chdir(Path(__file__).parent)
regions = {
 'street': {
  'oak_door':[285,143,331,232],
  'screen':[76,168,102,238],
  'bed_glass':[402,138,492,208],
  'walk':[278,310,355,348],
  'canopy':[12,32,119,130]},
 'living': {
  'ceiling':[313,22,350,64], 'oak':[388,125,553,143],
  'sofa':[65,220,168,240], 'sun_rug':[25,296,117,312],
  'floor':[418,279,549,322]},
 'bath': {
  'mirror':[222,114,280,170], 'plaster':[28,75,94,203],
  'oak':[169,273,306,306], 'shower':[470,149,519,282]},
}
def read(path):
 img=Image.open(path).convert('RGB').resize((640,360))
 return np.einsum('ijk,k->ij',np.array(img,dtype='f4'),[.2126,.7152,.0722])
out={}
report=json.load(open('ref.json'))
verified=Path('rechecked.json').exists() and json.load(open('rechecked.json'))['initial']==report['build']
for item in report['shots']:
 name=item['name']
 if name not in regions:continue
 latest=read(name+'-latest.png') if verified and Path(name+'-latest.png').exists() else None
 rt,ref=read(name+'-rt.png'),read(name+'-ref.png')
 for label,(x,y,r,b) in regions[name].items():
  out[f'{name}/{label}']={'area':[x,y,r,b],'rt':round(rt[y:b,x:r].mean(),2),'ref':round(ref[y:b,x:r].mean(),2)}
  if latest is not None:out[f'{name}/{label}']['latest']=round(latest[y:b,x:r].mean(),2)
print(out)
Path('zones.json').write_text(json.dumps(out,indent=2))
