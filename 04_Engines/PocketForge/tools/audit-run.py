from pathlib import Path
import hashlib,json,subprocess
def data(k):return json.loads(Path('evidence/'+k+'.json').read_text())
def digest(k):return hashlib.sha256(Path(k).read_bytes()).hexdigest()
for k,h in data('clean')['files'].items():assert digest(k)==h,k
assert digest('dist/Lanternwood.html')==data('release')['build']
assert digest('checkpoints/CP05/Lanternwood.html')==data('sustained')['build']
assert data('sustained')['summary']['duration']>=900000
assert not data('sustained')['errors'] and not data('sustained')['external']
assert data('editor')['roundTrip'] and len(data('editor')['playtests'])==2
assert len(data('regression')['cases'])==15
v=data('journey')
assert all(v['state']['flags'][k] for k in ['letter','key','mill','bloom','stamp1','stamp2','stamp3','finished'])
assert len(v['marks'])==26 and len(set(a['here'] for a in v['marks']))==8
assert [s['codec_type'] for s in data('Journey-media')['streams']]==['video','audio']
assert data('Workshop-media')['streams'][0]['codec_type']=='video'
for n in ['Journey','Workshop']:
 f=Path('evidence/'+n+'.mp4');assert f.stat().st_size==int(data(n+'-media')['format']['size'])
print(len(v['marks']),'UI actions and all adventure flags, both films and all tested hashes matched')
