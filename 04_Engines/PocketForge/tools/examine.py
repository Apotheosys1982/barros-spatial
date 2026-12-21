from pathlib import Path
from collections import defaultdict
import json,hashlib,sys
d=json.load(open('scope.json'))
groups=defaultdict(list)
for r in d['requirements']:
 for f in r['EvidencePath']:
  if f not in d['pinned']:raise SystemExit('Unpinned evidence '+f)
 if not r['OriginalInstruction'].strip():raise SystemExit('Empty instruction')
 if r['OutstandingWork']:groups[r['OutstandingWork']].append(r['RequirementId'])
for f,h in d['pinned'].items():
 if hashlib.sha256(Path(f).read_bytes()).hexdigest()!=h:raise SystemExit('Stale '+f)
print(len(d['requirements']),'requirements,',len(d['pinned']),'pinned files')
for k,v in groups.items():print(len(v),k,','.join(v))
