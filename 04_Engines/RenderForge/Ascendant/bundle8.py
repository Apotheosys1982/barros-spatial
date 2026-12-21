from pathlib import Path
import zipfile,sys,hashlib
def paths(*patterns):
 return {p for g in patterns for p in Path('.').glob(g) if p.is_file() and not p.name.startswith('.') and p.stat().st_size}
def pack(label,files):
 zname=Path('Ascendant-'+label+'.zip')
 with zipfile.ZipFile(zname,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  for f in sorted(files):
   if f.suffix in ['.mp4','.png','.jpg','.webp']:z.write(f,compress_type=zipfile.ZIP_STORED)
   else:z.write(f)
 print(label,len(files),zname.stat().st_size)
src=paths('*.js','*.cpp','*.glsl','*.json','*.jpg','*.sha','*.f32','*.md','shell.html','NOTICES.txt','native/*','art/*','textures/*','design/**/*','surface/**/*','surfaceink','art_gate.py','ledger.py','filter.py','scope.py','seal8.py','stage8.py','bundle8.py','rebake.sh','verify.sh','bake.sh','clean.sh','run8.sh','finaltest8.sh','evidence/mesh.json','evidence/path.png','evidence/*-[0-2].jpg','evidence/*-maps.png','evidence/rejected1/*','evidence/input.sha','evidence/notes.txt','evidence/tour-previous.json')
src-=paths('verify-review.js','scope-tests.py','surface/prior-scope.json','surface/previous*','surface/ack.log','surface/reminder.log','surface/__pycache__/*','surface/register8.py','scope.json')
offline=paths('Aether.html','NOTICES.txt','README.md')
if 'build' in sys.argv:
 pack('Source',src)
 pack('Offline',offline)
else:
 full=src|offline|paths('Review.html','Walk.mp4','scope.json','surface/ack.log','surface/reminder.log','evidence/*.*')
 full-=paths('evidence/score.f32','evidence/SHA256')
 pack('Review',full)
 with open('evidence/SHA256','w') as out:
  for p in sorted(full|paths('Ascendant-*.zip','geometry.bin')):
   print(hashlib.sha256(p.read_bytes()).hexdigest(),str(p),sep='  ',file=out)
