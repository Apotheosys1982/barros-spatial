"""Offline distribution experiment. Base masters only. Preserve numerical data maps."""
from PIL import Image,features
from pathlib import Path
import numpy as np,json,time,hashlib
root=Path('.webp')
root.mkdir(exist_ok=True)
report={}
for folder,items in [('maps',['oak','garden','woven','mineral']),('materials',['oak','boucle'])]:
 for name in items:
  src=Path(folder)/(name+'.png')
  f=root/(folder+'-'+name+'.webp')
  im=Image.open(src).convert('RGBA')
  start=time.monotonic()
  im.save(f,quality=96,method=5,exact=True)
  sec=time.monotonic()-start
  a=np.asarray(im).astype('f');b=np.asarray(Image.open(f).convert('RGBA')).astype('f')
  e=a[:,:,:3]-b[:,:,:3]
  assert not np.any(a[:,:,3]-b[:,:,3])
  report[str(src)]=dict(seconds=sec,source=hashlib.sha256(src.read_bytes()).hexdigest(),output=hashlib.sha256(f.read_bytes()).hexdigest(),encoder=features.version('webp'),bytes=src.stat().st_size,encoded=f.stat().st_size,psnr=float(10*np.log10(255**2/np.mean(e*e))),mae=float(np.abs(e).mean()),peak=float(np.abs(e).max()))
Path('proof/webp.json').write_text(json.dumps(report,indent=2))
