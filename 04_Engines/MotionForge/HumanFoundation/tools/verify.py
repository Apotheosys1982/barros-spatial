import hashlib,json
from pathlib import Path
pins=json.loads(Path('proof/BLACKBOX.json').read_text())['pinned']
for path,digest in pins.items():
 if hashlib.sha256(Path(path).read_bytes()).hexdigest()!=digest: raise SystemExit('Mismatch '+path)
print('Verified',len(pins),'pinned files')
