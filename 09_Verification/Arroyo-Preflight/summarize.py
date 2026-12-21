from statistics import median
import json
from pathlib import Path
report=json.loads(Path(__file__).with_name("measurements.json").read_bytes())
print(report["build"],report["system"])
for run in report["runs"]:
 print(run["pose"],run["batches"],run["invalid"],run["gl"],run["pending"])
 for i in [3,1,2,0]:
  blocks=[b for b in run['blocks'] if b['id']==i]
  assert len(blocks)==2
  def samples(k):return sorted(v for b in blocks for v in b[k])
  print(i,*[f'{median(samples(k)):.2f}' if samples(k) else '-' for k in ['gpu','mirror','frameMs','submit']],round(samples('frameMs')[121],2),[round(median(b["gpu"]),2) for b in blocks])
