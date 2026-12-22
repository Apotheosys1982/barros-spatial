import hashlib,json,sys,datetime
from pathlib import Path as P
root=P('../..')
ink=root/'InkForge'
lab=root/'CapabilityForge/Camera-HUD-156'
files=[ink/file for file in ['review.html','MaleAtlas.js','FemaleRig.js','ink.js','src/engine.js','src/post.glsl','src/vertex.glsl','src/riders.js','proof/BLACKBOX.json']]+[root/'MotionForge'/x for x in ['attachments.mjs','two-bone.mjs','Inventory-001/assets/Walk.glb']]+[lab/'assets/Canonical.glb',lab/'lab/control/D.glb']+list((lab/'lab/src').glob('*.*'))+list((root/'CharacterForge/src').glob('*.*'))
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
records={str(p.relative_to(root)):digest(p) for p in files if p.is_file()}
before=P('proof/preserved.json')
if not before.exists():before.write_text(json.dumps(records,indent=2))
else:assert json.loads(before.read_text())==records
pinned=json.loads((ink/'proof/BLACKBOX.json').read_text())['pinned']
checked=[p for p in pinned if (ink/p).is_file() and p in ['review.html','FemaleRig.js','studio.css']]
assert all(digest(ink/p)==pinned[p] for p in checked)
print(datetime.datetime.now(datetime.timezone.utc).isoformat(),len(records),'tracked',checked)
