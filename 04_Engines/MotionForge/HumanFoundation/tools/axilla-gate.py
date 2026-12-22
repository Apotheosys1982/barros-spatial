import json
from pathlib import Path
def read(name):
    return json.loads(Path('proof/axilla', name+'.json').read_text())
a = read('atlas')
assert a['start']==a['reset']=='Skeletal' and a['seen']==[113]*49 and not a['errors']
c = read('comparison')
assert c['matchedProjectionPairs']==4 and c['base']=='e3258643b8f1d21f75c52e872a17c343590c16c8'
old, new = c['runs']
assert new['islands']==1 and len(new['measurements'])==len(old['measurements'])==2
for b,n in zip(old['measurements'],new['measurements']):
    assert b['side']==n['side'] and 35<n['depth']<b['depth']-25
sections = read('sections')
v = read('video')['streams'][0]
assert sum(s['frames'] for s in sections)==int(v['nb_frames'])==1332
assert all(s['minInset']>0 for s in sections if s['key']!='Girdle')
assert all(row['darkBorderFrameCount']==0 for row in read('framing') if row['section']!='Girdle')
assert int(read('shoulder-video')['streams'][0]['nb_frames'])==240
assert read('pair')['matchedFrames']==240
print('Skeletal startup, 49 projections, paired lifts, single surface, section depths and joint framing verified')
