"""Private, reproducible local handoff. Run from Frontier-Performance."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
import hashlib,json,sys,posixpath,tempfile,subprocess,os
here=Path.cwd()
assert here.name=='Frontier-Performance'
root=here.parents[1]
def files(path):
 for p in path.rglob('*'):
  if p.is_file() and not p.is_symlink() and not any(q.startswith('.') or q=='__pycache__' for q in p.relative_to(path).parts):
   yield p.resolve()
paths=set()
for name in ['src','tools','artwork','fixtures','scenes']:paths.update(files(here/name))
for pat in ['*.md','*.txt','*.csv','*.json','*.html','dist/index.html','../GameAudioForge/*.json','../GameAudioForge/GameAudioManager.js','../MotionForge/*.js','../MotionForge/*.json','../WorldForge/src/house-layout.js','../WorldForge/dist/index.html']:
 paths.update(p.resolve() for p in here.glob(pat) if p.is_file())
def digest(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def run(args,cwd,log):
 subprocess.run(args,cwd=cwd,stdout=log,stderr=subprocess.STDOUT,check=True)
if '--rebuild' in sys.argv:
 import shutil
 with tempfile.TemporaryDirectory() as td,open('evidence/reproduction.log','w') as log:
  for f in paths:
   dest=Path(td)/f.relative_to(root)
   dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,dest)
  cwd=Path(td)/here.relative_to(root)
  run(['node','-v'],cwd,log)
  run(['npm','ci','--offline','--no-audit','--no-fund'],cwd,log)
  run(['node','tools/build.mjs','rebuilt'],cwd,log)
  assert digest(cwd/'rebuilt/index.html')==digest(here/'dist/index.html')
  print('Byte comparison passed',digest(here/'dist/index.html'),file=log)
 sys.exit()
for pat in ['evidence/*.jpg','evidence/*.log','evidence/*.json','evidence/*.txt','evidence/*.sha','Frontier-15min.mp4']:
 paths.update(p.resolve() for p in here.glob(pat))
for f in ['scope','09_Verification/scope.py','00_MissionControl/latest-scope']:paths.add(root/f)
for branch in [here,here.parent/'Frontier-Recreation']:
 paths.add(branch/'scope.json')
 paths.update((branch/k).resolve() for k in json.loads((branch/'scope.json').read_text())['pinned'])
old=here.parent/'Frontier-Recreation'
for name in ['src','fixtures','scenes','artwork']:paths.update(files(old/name))
for ext in ['*.json','*.md','*.html','*.txt']:paths.update(old.glob(ext))
for n in range(1,13):paths.add(old/('evidence/room-%02d.jpg'%n))
output='FG-PERF-002-source.zip'
with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=4) as z:
 for p in sorted(paths):
  z.write(p,str(p.relative_to(root)),compress_type=ZIP_STORED if p.suffix.lower() in ['.mp4','.jpg','.png','.webp'] else ZIP_DEFLATED)
with ZipFile(output) as z:
 assert z.testzip()==None
 for branch in [here,old]:
  for f,v in json.loads(z.read(str((branch/'scope.json').relative_to(root))))['pinned'].items():
   assert hashlib.sha256(z.read(posixpath.normpath(str(branch.relative_to(root)/f)))).hexdigest()==v,f
 print(len(z.namelist()),'files passed CRC and both ledger pin sets passed')
Path('SHA256SUMS').write_text(''.join(digest(Path(f))+'  '+f+'\n' for f in ['dist/index.html','comparison.html','Frontier-15min.mp4',output,'scope.json']))
