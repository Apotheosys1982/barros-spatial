"""Verify archive membership and rebuild both apps without copying a prior bundle."""
from pathlib import Path as P
import json,hashlib,tempfile,zipfile,subprocess,time,os,shutil
j=lambda f:json.loads(P(f).read_text())
def digest(f):
 h=hashlib.sha256()
 with P(f).open('rb') as src:
  for block in iter(lambda:src.read(1048576),b''):h.update(block)
 return h.hexdigest()
archive='RenderForge-Arroyo.zip'
out={'archive':digest(archive),'reuse':'Read-only locked local Node installation and two content-verified native light fields, plus encoded WebP inputs. No application cache, assembled models or earlier distributions supplied. This is a warm transport rehydration.'}
with tempfile.TemporaryDirectory(dir='.') as tmp, zipfile.ZipFile(archive) as z:
 root=P(tmp)
 assert not any(x.startswith(('authority/','.cache/','node_modules/')) or x.lower().endswith('arroyo.html') or '..' in P(x).parts or P(x).is_absolute() for x in z.namelist())
 out['entries']=len(z.namelist())
 for name in z.namelist():
  # Local APFS clones of verified identical archive entries keep scratch use low.
  assert hashlib.sha256(z.read(name)).hexdigest()==digest(name),name
  dst=root/name
  dst.parent.mkdir(exist_ok=True,parents=True)
  if not os.path.isfile(name):raise ValueError(name)
  if subprocess.run(['cp','-c',name,dst],stderr=subprocess.DEVNULL).returncode:z.extract(name,tmp)
 (root/'node_modules').symlink_to(P('node_modules').resolve(),target_is_directory=True)
 cache=root/'.cache';cache.mkdir()
 for row in j('proof/Arroyo-compile.json')['steps']:
  if row['stage'].startswith('GI-'):
   for f in [row['key']+'.json',row['hash']]:shutil.copyfile(P('.cache')/f,cache/f)
 for label,args in [('Arroyo',[]),('Arroyo-compact',['--compact'])]:
  start=time.monotonic()
  subprocess.run(['node','compile.js',*args],cwd=root,check=True)
  data=j(root/('proof/'+label+'-compile.json'))
  assert digest(root/(label+'.html'))==digest(label+'.html')==data['output']
  assert all(not row['hit'] for row in data['steps'] if row['stage']=='distribution')
  out[label]={'seconds':time.monotonic()-start,'sha256':data['output'],'hits':[r['stage'] for r in data['steps'] if r['hit']]}
  # Release just the temporary full build before constructing compact.
  (root/(label+'.html')).unlink()
  (cache/next(r['hash'] for r in data['steps'] if r['stage']=='distribution')).unlink()
P('proof/recovered.json').write_text(json.dumps(out,indent=2))
print(out)
