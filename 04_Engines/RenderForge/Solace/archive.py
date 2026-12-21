from pathlib import Path
import hashlib,json,zipfile,sys
include=[]
for p in sorted(Path('.').rglob('*')):
 if not p.is_file() or any(x in p.parts for x in ('node_modules','__pycache__','.DS_Store','.tracer','geometry.bin','source-manifest.json','Solace-Source.zip','adjust.py','compare.sh','NOTICES.txt','init.py','revision.py')):continue
 if p.name.startswith('f') and p.stem[1:].isdigit() and p.suffix=='.jpg':continue
 include.append(p)
manifest=Path('source-manifest.json')
manifest.write_text(json.dumps({str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in include},indent=2))
if '--manifest' not in sys.argv:
 with zipfile.ZipFile('Solace-Source.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
  for p in [*include,manifest]:z.write(p,'Solace/'+str(p))
 with zipfile.ZipFile('Solace-Source.zip') as z:
  assert not z.testzip()
  print(len(z.namelist()),'files, verified')
