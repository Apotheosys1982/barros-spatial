"""Create the portable project. Separate private evidence from playable bytes."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib, json
here=Path(__file__).resolve().parent.parent
base=here.parent
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
files=[base.parent/'scope',base.parent/'00_MissionControl/latest-scope']
for pat in ['Frontier-Ground.mp4','src/**/**','tools/**/**','artwork/**/**','art/**/**','fixtures/**/**','scenes/**/**','*.md','*.txt','art*.json','scope.json','package*.json','index.template.html','dist/index.html','evidence/*.log','evidence/*.jpg','evidence/*.json','evidence/*.md','evidence/*.sha','evidence/*.txt','evidence/*.mjs','gallery.html']:
 for p in here.glob(pat):
  if p.is_dir():files.extend(f for f in p.iterdir() if f.is_file() and not f.name.startswith('.'))
  elif p.is_file():files.append(p)
for pat in ['MotionForge/*.js','MotionForge/*.json','GameAudioForge/*.json','GameAudioForge/GameAudioManager.js','WorldForge/src/house-layout.js','WorldForge/src/title-cats.js','WorldForge/dist/index.html']:
 files.extend(base.glob(pat))
for n in ['art_gate.py','scope.py']:files.append(base.parent/'09_Verification'/n)
with ZipFile(here/'Frontier-Ground-source.zip','w',compression=ZIP_DEFLATED,compresslevel=5) as z:
 for p in sorted(set(files)):
  z.write(p,str(p.relative_to(base.parent)))
print(len(set(files)),'project files')
