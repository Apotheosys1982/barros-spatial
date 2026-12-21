import json
from pathlib import Path as P
def f(s):return json.loads(P(s).read_text())
o,n=f('proof/prior/trace.json'),f('proof/trace.json')
q=[]
for i,(a,b) in enumerate(zip(o,n)):
 if not a.get('grip') or not a['grip'].get('key'):continue
 x,y=a['grip'],b['grip']
 for k in ['x','z','axis','r','h','roll','key']:assert x[k]==y[k]
 dy=(y['y']-x['y'])*540
 if i>=189:assert dy==0
 if dy:q.append([i,round(dy,2)])
print(q)
assert q[-1][0]==188 and 40<q[-1][1]<48
P('proof/placement.json').write_text(json.dumps({'height':540,'downwardPx':q,'openWristPositionsIdentical':True,'sameRotationAndScale':True},indent=2))
