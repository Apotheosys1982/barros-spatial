"""Validate downloaded release inputs without executing package contents."""
import hashlib,json,sys,tarfile
from pathlib import Path
def check(b,d):
 if hashlib.sha256(b).hexdigest()!=d:raise ValueError('digest mismatch')
root=Path(__file__).resolve().parents[1]
registry=json.loads((root/'03_Registries/spatial-components.json').read_text())['engines']
record=json.loads((root/'VIS-001.json').read_text())
for key,digest in record['pins'].items():
 p=registry[key]['evaluationCandidate']
 folder=Path(sys.argv[1])/key
 archive=folder/p['url'].split('/')[-1]
 check(archive.read_bytes(),digest)
 receipt=(folder/'BLACKBOX.json').read_bytes()
 check(receipt,p['receipt'])
 r=json.loads(receipt)
 if digest!=p['sha256'] or r['package']!=digest or r['version']!=p['version']:raise ValueError(key)
 with tarfile.open(archive) as t:
  for path,d in p['sourceHashes'].items():check(t.extractfile('package/'+path).read(),d)
 if key=='RenderForge':
  if r['consumer']!=record['observations']:raise ValueError('stale observations')
  for v in r['parity'].values():
   if len(v['views'])!=7 or any(row['sha256']!=v['baseline'][k]['sha256'] or row['camera']!=v['baseline'][k]['camera'] for k,row in v['views'].items()):raise ValueError('view regression')
  if any(r['consumer']['sharedDisplayNegativeControl'][k]['pixels']<=0 for k in ['residence','arroyo']):raise ValueError('missing witness')
 print(key,p['version'],'verified')
