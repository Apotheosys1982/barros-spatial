from pathlib import Path
import zipfile
patterns=['*.js','*.cpp','index.html','package*.json','*.md','*LICENSE*','*.py','*.lock.json','house.json','rooms.json','garden.json','contract.json','cameras.json','core/*.js','tests/*.js','tests/*.md','tests/mirror-path.json','proof/mirror-path.sha','studio/*.js','studio/*.md','src/*.js','scenes/*.json','maps/*','materials/*.js','materials/*.mjs','materials/*.txt','materials/*.md','materials/tiers.json','materials/oak.png','materials/boucle.png','art/**/*','reference/*.py','reference/*.sh','reference/*.mjs','reference/*.md','reference/req.txt','reference/holdout.json','reference/holdout.lock','reference/holdout.sha','reference/suite.json','skill/*']
with zipfile.ZipFile('RenderForge-V2.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as f:
 for v in sorted(set(p for pat in patterns for p in Path('.').glob(pat) if p.is_file() and not p.name.startswith('.') and p.name not in ('PAUSED.md','RESULTS.md','CHECKPOINT.md','stage.js','export.js','production.py','register.py','status.py','review.py'))):
  z=zipfile.ZipInfo(v.as_posix(),(2026,12,18,0,0,0))
  z.create_system=3
  z.external_attr=(0o100755 if v.suffix=='.sh' else 0o100644)<<16
  f.writestr(z,v.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=2)
