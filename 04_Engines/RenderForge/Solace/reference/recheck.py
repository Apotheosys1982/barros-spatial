"""Reconfirm identical physical inputs after a presentation-only rebuild. Any difference requires retracing."""
from pathlib import Path
import os, json, subprocess, sys
import numpy as np
from PIL import Image
os.chdir(Path(__file__).parent)
manifest=json.load(open("snapshot.json"))
report=json.load(open("ref.json"))
assert report["build"]==manifest["sourceHash"]
root=Path(os.environ.get('REF_HOME','/tmp/solace9-ref'))/'recheck'
cam=manifest["cameras"][0]
dest=root/'rechecked.json'
subprocess.run(["node","export.mjs",*[c["id"] for c in manifest["cameras"]]],check=True,
               env={**os.environ,'SNAPSHOT':str(dest),'REF_HOME':str(root),'WIDTH':str(cam["width"]),'HEIGHT':str(cam["height"]), 'SHOT_PREFIX':str(root)+'/'} )
current=json.loads(dest.read_text())
assert manifest.keys()==current.keys()
for key in manifest:
 if key!='sourceHash':assert current[key]==manifest[key],f'Canonical {key} changed, rerender'
def lum(f):
 return np.einsum("ijk,k->ij",np.array(Image.open(f).convert('RGB').resize((32,18)),dtype='f4'),[.2126,.7152,.0722])
rows=[]
for item in report['shots']:
 name=item['name']
 before=Path(name+'-rt.png')
 after=root/before
 rows.append({'shot':name,'identical_rt_pixels':np.array_equal(Image.open(after),Image.open(before)),
              'latest_abs_mean_luma_32x18':np.abs(lum(after)-lum(name+'-ref.png')).mean()})
 path=Path(name+'-latest.png')
 if not rows[-1]['identical_rt_pixels']:path.write_bytes(after.read_bytes())
 else:path.unlink(missing_ok=True)
record={'initial':report['build'],'current':current['sourceHash'],'same_physical_inputs':True,'geometry':manifest['geometryHash'],'shots':rows}
Path('rechecked.json').write_text(json.dumps(record,indent=2))
print(record)

subprocess.run([sys.executable,"zones.py"],check=True)
