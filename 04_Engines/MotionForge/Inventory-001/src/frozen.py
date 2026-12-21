from pathlib import Path
import hashlib,json
base=Path('../../..')
meta=json.loads((base/'04_Engines/CapabilityForge/MF-ALP-012/BLACKBOX.json').read_text())
root=base/meta['archive']['path']
def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for buf in iter(lambda:f.read(1048576),b''):h.update(buf)
 return h.hexdigest()
p=root/'inventory.json'
assert sha(p)==meta['archive']['sha256']
files=json.loads(p.read_text())['files']
assert len(files)==meta['archive']['count']
for name,e in files.items():assert sha(root/name)==e['sha256'],name
for name,h in meta['runtime'].items():assert sha(base/'04_Engines/CapabilityForge/MF-ALP-012/web'/name)==h
Path('proof/frozen.json').write_text(json.dumps(dict(verifiedArchivedFiles=len(files),releaseFiles=len(meta['runtime']),inventory=sha(p)),indent=2))
