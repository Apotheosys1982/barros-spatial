"""Run on captured evidence. Do not infer aesthetic or anatomical approval."""
import json
from pathlib import Path
def read(name):return json.loads(Path('proof/integrity/'+name+'.json').read_text())
a,b,c,d=map(read,['anatomy','whole-body','contact','digits'])
base=read('preflight')
assert list(b['postures'])==base['ids'] and len(b['postures'])==49
assert len(b['toeChecks'])==28 and all(min(v.values())>.001 for v in b['toeChecks'].values())
assert len(d['cases'])==16 and len(d['tests'])==30 and d['min']>=0
assert all(n['parent']==a['nodes'][k]['parent'] for k,n in base['reference']['local'].items())
assert all(u['bounded'] for v in a['nodes'].values() for pair in v['axes'] if pair for u in pair)
assert all(t['failures']==0 and t['drift']<1e-6 for t in c['motion'].values())
for name,p in b['postures'].items():
 assert not p['warnings'] and p['lengthError']<1e-7 and all(p['locked']),name
 assert p['geometry']['low']>-.001 and p['clearance']['minimum']>=0,name
 assert all(v['digitClearance']>=0 for v in p['limbs']),name
assert all(b['postures']['Yoga.'+p]['margin']>0 for p in ['Bridge','Tree','WarriorThree'])
for name,t in b['trials'].items():
 assert t['minimum']>-.001 and t['seat']>-.001 and t['wall']>-.001 and t['clearance']>=0,name
 assert t['stretch']<1e-7 and t['rotation']<12 and t['delta']<.09 and not t['warningFrames'],name
 assert t['drift']<.0001 and t['maxTarget']<.002,name
for panel in ['Regions','Turnaround']:assert read('diagnostics')[panel]['matchingProjectionPairs']==12
for trial in read('study-ui').values():assert len(trial['studies'])==8 and trial['comparisonPixelDelta']>100 and not trial['errors']
for trial in ['desktop','phone']:
 assert not read('hand-ui')[trial]['errors'] and read('browser')[trial]['timeline']
assert read('video')['streams'][0]['nb_frames']=='865'
print('Verified numeric screening, hand and foot regressions, projection, offline UI and film frame count')
