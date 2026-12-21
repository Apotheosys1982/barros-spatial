"""Snapshot local work products, retaining their repository-relative layout."""
import os,json,ctypes,hashlib,shutil
from pathlib import Path
root=Path('../../..').resolve()
dest=root/'10_Releases/ALPINE-Supernova-1.0'
base=root/'04_Engines/CapabilityForge'
clone=ctypes.CDLL(None,use_errno=True).clonefile
def sha(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
 return h.hexdigest()
def take(src):
 if src.is_symlink():return
 if src.is_dir():
  if src.name in ('node_modules','local','__pycache__','.git','.netlify','.venv','venv'):return
  for f in sorted(src.iterdir()):take(f)
 elif src.is_file():
  if src.name.startswith(('.env','.DS_Store')) or src.suffix in ('.pyc','.blend1'):return
  relative=src.relative_to(root)
  out=dest/relative
  out.parent.mkdir(exist_ok=True,parents=True)
  if not out.exists():
   if clone(os.fsencode(src),os.fsencode(out),0)!=0:shutil.copy2(src,out)
  digest=sha(out)
  assert digest==sha(src),relative
  files[str(relative)]=dict(bytes=src.stat().st_size,sha256=digest)
files={}
for n in range(2,12):take(base/f'MF-ALP-{n:03}')
for folder in ('MeshForge','MeshForge-V0.2','MeshForge-V0.4','../PerceptualForge/ALPINE','../MotionForge','../ReplayForge'):
 take((base/folder).resolve())
for f in ['web','lab','src','README.md','proof/deploy.json','proof/live.json','proof/social.json']:
 take((base/'MF-ALP-012'/f))
for f in (root/'.agents/skills').glob('barros-v1-*'):take(f)
for f in ['BARROS-Spatial-Skill-Pack-V1.zip','SKILLS.md']:take(base/'MF-ALP-012'/f)
assert all('04_Engines/CapabilityForge/MF-ALP-010/masters/'+p+'.glb' in files for p in json.load(open('../MF-ALP-010/manifest.json')))
manifest=dict(files=files,bytes=sum(i['bytes'] for i in files.values()),exclude='Local caches, credentials in local work directories, Python environments, dependency trees, links and Blender backup files')
(dest/'inventory.json').write_text(json.dumps(manifest,indent=1))
Path('proof/archive.json').write_text(json.dumps(dict(path=str(dest.relative_to(root)),count=len(files),bytes=manifest['bytes'],sha256=sha(dest/'inventory.json')),indent=2))
print(len(files),manifest['bytes'])
