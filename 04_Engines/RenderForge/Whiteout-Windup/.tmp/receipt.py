import hashlib,json,zipfile
from pathlib import Path as P
def read(n):return json.loads(P(n).read_text())
def sha(n):return hashlib.sha256(P(n).read_bytes()).hexdigest()
def route(n):
 r=read(n); t=r['final']
 assert t['mode']=='win' and not t['error']
 return {**r['info'],'frames':r['frames'],**{k:t.get(k) for k in ('mode','repairs','error','lost')}}
assert 'Arc regression passed.' in P('proof/verify.log').read_text()
assert 'Clean field and single-file build identical.' in P('proof/clean.log').read_text()
with zipfile.ZipFile('WHITEOUT-source.zip') as z:
 assert not any('crop-' in f or f.endswith('.mp4') or '.tmp/' in f for f in z.namelist())
 for f in ['arc/pose.js','arc/take.js','arc/arm.webp','flow.js','arc-test.mjs']:
  assert z.read(f)==P(f).read_bytes()
d=dict(order='RF-GAME-014D-Windup',prior='Whiteout-Arc',files={f:dict(sha256=sha(f),bytes=P(f).stat().st_size) for f in ['WHITEOUT.html','WHITEOUT-source.zip','Throw.mp4','Motion.mp4','proof/windup.jpg','arc/take.js','arc/art.lock.json']},desktop=route('proof/loop.json'),touch=route('proof/phone/mission.json'),motion=read('proof/arc.json'),visibility=[dict(width=v['w'],height=v['h'],offscreen=v['blank']) for v in read('proof/visibility.json')],comparison=read('proof/comparison.json'),clean=True,public=False,phoneHardwareTested=False)
P('BLACKBOX.json').write_text(json.dumps(d,indent=2))
print(d['desktop'],d['touch'])
