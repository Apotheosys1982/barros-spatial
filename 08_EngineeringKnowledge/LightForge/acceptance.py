from pathlib import Path
from tempfile import TemporaryDirectory
import shutil,subprocess,json,hashlib,gzip,tarfile,zipfile,re,datetime
root=Path('../..').resolve()
src=root/'04_Engines/LightForge'
archive=root/'10_Releases/LF-INIT-001'
sha=lambda b:hashlib.sha256(b).hexdigest()
receipt={'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'inputs':{},'outputs':{},'checkpoint':{}}
for l in (archive/'checkpoint').read_text().splitlines():
 h,f=l.split()
 assert sha((root/f).read_bytes())==h
 receipt['checkpoint'][f]=h
with tarfile.open(archive/'frontier.tgz') as t:
 files=[f for f in t if f.isfile() and '/._' not in f.name]
 receipt['backupFiles']=len(files)
 receipt['changed']=[f.name for f in files if not (root/f.name).exists() or t.extractfile(f).read()!=(root/f.name).read_bytes()]
with TemporaryDirectory() as d:
 p=Path(d)/'LightForge'
 (p/'dist').mkdir(parents=True)
 (p.parent/'WorldForge').mkdir()
 (p.parent/'WorldForge/node_modules').symlink_to(src.parent/'WorldForge/node_modules')
 for name in 'scene.json build.mjs runtime.js vertex fragment detail sound.js shafts'.split():
  shutil.copy(src/name,p/name)
  receipt['inputs'][name]=sha((p/name).read_bytes())
 subprocess.check_output(['node','build.mjs'],cwd=p)
 for f in (p/'dist').iterdir():
  assert f.read_bytes()==(src/'dist'/f.name).read_bytes(),f.name
  receipt['outputs'][f.name]=sha(f.read_bytes())
 for name in ['Fidelity','Micro']:
  path=p/'dist'/name
  html=path.with_suffix('.html').read_bytes()
  assert not re.search(rb'https?://|fetch\(|XMLHttpRequest|WebSocket|<script src',html)
  assert gzip.decompress(path.with_suffix('.html.gz').read_bytes())==html
  assert subprocess.check_output(['node','-e','process.stdout.write(require("zlib").brotliDecompressSync(require("fs").readFileSync(process.argv[1])))',str(path)+'.html.br'])==html
  with zipfile.ZipFile(path.with_suffix('.zip')) as z:assert z.namelist()==['index.html'] and z.read('index.html')==html
  assert json.loads((p/'dist/manifest.json').read_text())[name]['sha256']==sha(html)
 js='const SCENE=require("./scene.json"),document={querySelector:()=>({getContext:()=>null})},begin=0;'+(p/'runtime.js').read_text().split('let prog=')[0]+';process.stdout.write(Buffer.from(data.buffer))'
 buf=subprocess.check_output(['node','-e',js],cwd=p)
 assert buf==subprocess.check_output(['node','-e',js],cwd=p)
 import struct,math
 assert len(buf)%1008==0
 for off in range(0,len(buf),84):
  a,b,c=struct.iter_unpack('7f',buf[off:off+84])
  assert all(math.isfinite(v) for point in [a,b,c] for v in point)
  assert a[3:]==b[3:]==c[3:] and a[-1] in range(8)
  k=next(i for i in range(3) if abs(a[i+3])==1)
  assert a[k]==b[k]==c[k]
  i,j=(k+1)%3,(k+2)%3
  assert (b[i]-a[i])*(c[j]-a[j])!=(b[j]-a[j])*(c[i]-a[i])
 receipt['geometry']={'triangles':len(buf)//84,'bytes':len(buf),'sha256':sha(buf)}
print(json.dumps(receipt,indent=2))
