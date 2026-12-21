"""Check coverage against actual release hashes and run products."""
import hashlib, json, re, subprocess
from pathlib import Path
def fetch(n):return json.loads(Path('evidence/'+n+'.json').read_text())
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def clean(d):
 assert not d.get('external') and not d.get('errors'),str(d.get('errors'))[:160]
m=fetch('matched')
s=fetch('sustained')
clean(m);clean(s)
assert len(m['runs'])==9
for n,h in m['hashes'].items():
 assert sha('../'+n+'/dist/index.html')==h
 assert sorted(a['round'] for a in m['runs'] if a['name']==n)==[0,1,2]
assert sha('dist/index.html')==s['sha256'] and s['finished'] and s['encoder']==0
assert sum(t for k,t in s['frames'])>=9e5
assert all(a['context']=='ready' and a['visible']=='visible' for a in s['memory'])
# H exits near a light before the room checkpoint is sampled.
# 'room' is marked only after the game's active room check succeeds.
assert sum(stage=='room' for _,stage in s['steps'])==s['cycles']>=12
assert len({a['actors'].get('action') for a in s['memory'] if a['id']=='room'})>=12
assert max(len(a['actors']['riders']['riders']) for a in s['memory'])>=2
assert all(a['external']==[] for a in [s,m,fetch('mobile'),fetch('resources')])
for name in ['continuity','mobile','portals']:
 a=fetch(name);clean(a);assert a['finished']
assert len(fetch('portals')['rooms'])==12
for n in ['modules','resources']:
 a=fetch(n);clean(a);assert a['passed']
assert len(fetch('resources')['visits'])==24
g=fetch('gallery');clean(g);assert len(g['pairs'])==19
assert len(fetch('light-trade'))==4
v=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,r_frame_rate','-of','json','Frontier-15min.mp4']))
assert abs(float(v['format']['duration'])-s['video']['output']/8)<.1
runs=Path('evidence/runner.log').read_text()
exits=dict(re.findall('^(\\S+) exit=(\\d+)',runs,re.M))
assert len(exits)>=20 and all(code=='0' for code in exits.values()),exits
print(json.dumps(dict(video=v,validatedHash=s['sha256'],suites=list(exits),soakSeconds=fetch('soak')['summary']['time'],circuits=2,loops=s['cycles'],pairs=len(g['pairs'])),indent=2))
