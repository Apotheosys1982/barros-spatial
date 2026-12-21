from pathlib import Path
import json,hashlib,zipfile
home=Path.cwd()
p=home/'PocketForge-1.0.zip'
def keep(f):
 return f.is_file() and f.suffix not in ['.zip','.pyc','.log'] and not any(k.startswith('.') or k in ['node_modules','recheck','__pycache__'] for k in f.parts)
def collect():return sorted(f for f in Path('.').rglob('*') if keep(f))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
Path('SHA256SUMS').write_text(''.join(digest(f)+'  '+str(f)+'\n' for f in collect() if f.name!='SHA256SUMS'))
with zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for f in collect():z.write(f,'PocketForge/'+str(f))
with zipfile.ZipFile(p) as z:
 assert z.testzip() is None
 for f in collect():assert hashlib.sha256(z.read('PocketForge/'+str(f))).hexdigest()==digest(f)
 print(len(z.namelist()),p.stat().st_size,digest(p))
