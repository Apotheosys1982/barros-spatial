"""Lab-only closure checks. Run after qualification and sh preserve.sh."""
import hashlib,json,subprocess
from pathlib import Path as P
from zipfile import ZipFile,ZIP_DEFLATED
def take(name):return json.loads(P('proof',name+'.json').read_text())
def fingerprint(f):
 p=P(f)
 return dict(bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
artifact='WHITEOUT.html'
loop=take('loop')
phone=take('phone/mission')
check=take('checkpoint')
perf=take('perf')
film=take('video')['streams']
assert perf['sha256']==fingerprint(artifact)['sha256']
assert len(perf['runs'])==2
assert all(s['error']==s['lost']==0 for s in perf['runs'])
assert int(film[0]['nb_frames'])==(loop['frames']+1)//2 and film[1]['codec_name']=='aac'
assert abs(float(film[0]['duration'])-float(film[1]['duration']))<.1
assert set(q['objective'] for q in loop['trace'])==set(range(-1,20))
assert check['swipes']['interact']['ads']==0 and check['swipes']['interact']['stage']==1
assert check['wave']==[0,2,0] and check['reloaded']==2 and len(check['doors'])==8
assert 'Mission completed offline' in P('proof/clean.log').read_text()
assert 'Windup pins match' in P('proof/preserve.log').read_text()
assert 'pass' in P('proof/phone.log').read_text()
assert all(row.endswith(' 0') for row in P('proof/checks.log').read_text().splitlines())
def outcome(r):
 f=r['final']
 assert f['mode']=='win' and f['error']==f['lost']==0 and f['repairs']==17 and f['found']==1
 return {**r['info'],'steps':r['frames'],**{k:f[k] for k in 'mode elapsed objective repairs hp found preloads evictions lost error'.split()}}
runs=[]
for r in perf['runs']:
 runs.append({'resolution':[r['width'],r['height']],'device':r['device'],'samples':[{k:v for k,v in a.items() if k!='raw'} for a in r['samples']]})
result=dict(order='RF-GAME-015',title='WHITEOUT — Beyond the Ridge',baseline=fingerprint('../Whiteout-Windup/WHITEOUT.html'),isolated=True,network='offline Chrome, no deployment',
 artifacts={f:fingerprint(f) for f in [artifact,'Map.svg','Campaign.mp4','WHITEOUT-source.zip','REVIEW.md','README.md']},
 desktop=outcome(loop),touchEmulation=outcome(phone),touchPanel=take('phone/gestures')['screen'],
 control=check,opening=take('challenge'),coverage=sorted(set(q['objective'] for q in loop['trace'])),
 video=film,timingMethod=perf['mode'],timings=runs,tests=P('proof/checks.log').read_text().splitlines(),
 limits=['Scripted offline routes on Standard','Synthetic pointer campaign with separate wall-clock touch tests','No physical phone, human balance or artistic sign-off','Warm post-encounter sweeps only, no continuous 60 fps guarantee','Cell disposal releases geometry, shared textures and CPU data stay resident','Kestrel field only, new spaces use local lighting'])
P('BLACKBOX.json').write_text(json.dumps(result,indent=2)+'\n')
with ZipFile('Evidence.zip','w',compression=ZIP_DEFLATED) as z:
 for f in ['BLACKBOX.json','README.md','REVIEW.md','Map.svg','scope.json','capability.json']:z.write(f)
 for p in sorted(P('proof').rglob('*')):
  if p.is_file() and (p.suffix in ('.jpg','.json') or p.name in ['preserve.log','checks.log','film.log','clean.log','context.log','phone-route.log','phone.log','standalone.log','audio.log','perf.log','reviewed.log','pressure.log','build.log']):z.write(p)
print('Verified both wins, all steps, video duration, reported sweeps, baseline and clean room.')
