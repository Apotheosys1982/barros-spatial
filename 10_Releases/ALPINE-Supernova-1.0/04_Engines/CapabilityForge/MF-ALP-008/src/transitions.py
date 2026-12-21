import json,subprocess
from pathlib import Path
from statistics import mean
d=json.loads(Path('lab/proof/compare.json').read_text())
assert not d['errors']
assert d['clips'][2]['held']==list(range(2916,2971))*3
report={}
for key in ('base','volume','triple'):
 p=subprocess.Popen(['ffmpeg','-loglevel','error','-i','local/'+key+'.mp4','-vf','crop=576:480:192:120,scale=144:120,format=gray','-f','rawvideo','pipe:1'],stdout=subprocess.PIPE)
 count=144*120
 prev=None
 frames=[]
 for i in range(582):
  buf=p.stdout.read(count)
  assert len(buf)==count
  frames.append(sum(abs(x-y) for x,y in zip(prev,buf))/count if prev and i%194 in (61,62,63,116,117,118) else None)
  prev=buf
 assert p.wait()==0
 report[key]={k:{'on':[round(frames[j*194+i],2) for i in (61,62,63)],'off':[round(frames[j*194+i],2) for i in (116,117,118)]} for j,k in enumerate(('hero','aerial','chase'))}
print(report)
Path('proof/transitions.json').write_text(json.dumps({'scope':'Consecutive frame absolute mean luma change over centered 576 x 480 window reduced to 144 x 120. Before, at, after switch. Includes motion and scenery. No human threshold inferred.','samples':report},indent=2))
