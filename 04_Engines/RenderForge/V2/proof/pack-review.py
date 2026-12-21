"""Local verification supplement. Unpack into a fresh copy of the matching source tree."""
from pathlib import Path
import zipfile,json
content=set()
for s in ('Review.html','BLACKBOX.json','scope.json','RESULTS.md','proof/isolate.mjs','proof/parity.mjs','proof/probe-audit.mjs','proof/restore.py','proof/resources.py','proof/replay.sh','proof/review.mjs','proof/pack-review.py','proof/latest/*.json','proof/latest/*.md','proof/*.json','proof/*.sha','proof/challenge/*','proof/refine/*','proof/strata/*','proof/final-restore/*','reference/*-results.json','reference/*review.md','reference/blind-*-rt.png','reference/blind-*-path.png','proof/ack.log','proof/final.log','proof/preserved.log'):
 content.update(p for p in Path().glob(s) if p.is_file())
content.discard(Path('Review.html'))
with zipfile.ZipFile('Verification.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as z:
 z.writestr('Verification.txt','Local supplementary diagnostics and frozen receipts for the matching RenderForge-V2.zip. Extract over a clean source restoration before rebuilding. The local Review.html and its larger stills, video and original production dependencies remain in the workspace. Project registry and ledger commands are workspace-only. See RESULTS.md and README.md.\n')
 for f in sorted(content):z.write(f)
print(len(content))
