import json
from pathlib import Path as P
def shots(root):return json.loads((P(root)/'proof/trace.json').read_text())
old=shots('../Whiteout-Arc')
new=shots('.')
assert len(old)==len(new)==300
assert [f['i'] for f in old if f.get('prop')]==[f['i'] for f in new if f.get('prop')]
same=[i for i in range(187,201) if old[i].get('grip')==new[i].get('grip')]
a,b=old[187]['grip'],new[187]['grip']
assert [k for k in a if a[k]!=b[k]]==['exposure'] and abs(a['exposure']-b['exposure'])<.00001
assert same==list(range(188,201)),same
assert old[189]['bridge'] and new[189]['bridge'] and new[200]['idle']
d={"frame187ExposureDelta":b["exposure"]-a["exposure"],'unchangedPoseFrames':same,'release':189,'rest':200,'sameCarriedInterval':True}
P('proof/comparison.json').write_text(json.dumps(d,indent=2))
print(d)
