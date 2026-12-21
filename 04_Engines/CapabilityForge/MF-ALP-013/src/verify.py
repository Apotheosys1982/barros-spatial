"""Read-only check of the prior archive, prior launcher and deployed staging folder."""
from pathlib import Path as P
import hashlib,json,subprocess
def sha(f):
 h=hashlib.sha256()
 with open(f,'rb') as src:
  for chunk in iter(lambda:src.read(1<<20),b''):h.update(chunk)
 return h.hexdigest()
def read(p):return json.loads(P(p).read_text())
frozen=read('../MF-ALP-012/BLACKBOX.json')
archive=P('../../..')/frozen['archive']['path']
manifest=archive/'inventory.json'
assert sha(manifest)==frozen['archive']['sha256']
files=read(manifest)['files']
assert len(files)==frozen['archive']['count']
for name,obj in files.items():assert sha(archive/name)==obj['sha256'],name
old=P.home()/'Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-012/ALPINE.app'
new=P.home()/'Desktop/ALPINE.app'
for app in (old,new):subprocess.run(['codesign','--verify',str(app)],check=True)
for name,digest in frozen['runtime'].items():
 assert sha(P('../MF-ALP-012/web')/name)==digest
 if name!='_headers':assert sha(old/'Contents/Resources'/name)==digest
hashes={p.name:sha(p) for p in sorted(P('web').iterdir())}
for name,digest in hashes.items():
 if name!='_headers':assert sha(new/'Contents/Resources'/name)==digest
subprocess.run(['shasum','-a','256','-c','proof/identity.sha'],check=True)
subprocess.run(['shasum','-a','256','-c','proof/web.sha'],check=True)
subprocess.run(['python3','../../../09_Verification/art_gate.py','authority.json','--through','5'],check=True)
report={'archiveCount':len(files),'baseline':frozen['deployment']['deploy_id'],'previousFiles':len(frozen['runtime']),'backup':str(old),'release':hashes,'bytes':sum(f.stat().st_size for f in P('web').iterdir())}
P('proof/preservation.json').write_text(json.dumps(report,indent=2))
