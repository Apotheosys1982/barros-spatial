from pathlib import Path
import json,hashlib,zipfile,sys
def paths(*globs):
 return set(p for g in globs for p in Path('.').glob(g) if p.is_file() and not p.name.startswith('.'))
def save(label,items):
 with zipfile.ZipFile('Zenith-'+label+'.zip','w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  for f in sorted(items):z.write(f)
 print(label,len(items))
source=paths('*.js','*.sh','*.cpp','*.json','*.py','*.glsl','*.jpg','*.md','*.f32','parts.sha','channels.sha','shell.html','NOTICES.txt','native/*','art/*','textures/*','design/**/*','evidence/rejected1/*','evidence/path.png','evidence/mesh.json','evidence/*-[0-2].jpg','evidence/*-maps.png','evidence/old-*.jpg','evidence/tour-previous.json','evidence/notes.txt','evidence/input.sha')
if 'build' in sys.argv:
 save('Source',source)
 save('Offline',paths('Aether.html','NOTICES.txt'))
else:
 full=source | paths('Review.html','Aether.html','Walk.mp4','evidence/*.*','evidence/first/*')
 full-=paths('evidence/score.f32','evidence/SHA256','evidence/*.log.old')
 save('Review',full)
 with open('evidence/SHA256','w') as f:
  for p in sorted(full|paths('Zenith-*.zip','geometry.bin')):
   print(hashlib.sha256(p.read_bytes()).hexdigest(),str(p),sep='  ',file=f)
