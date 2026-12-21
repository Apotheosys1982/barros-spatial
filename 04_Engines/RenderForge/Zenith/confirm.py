"""Verify the existing receipts before recording technical verification."""
import json,hashlib,subprocess
from pathlib import Path
read=lambda p:Path('evidence',p).read_text()
data=lambda n:json.loads(read(n+'.json'))
actual=hashlib.sha256(Path('Aether.html').read_bytes()).hexdigest()
assert actual in read('clean.log') and actual in read('latest.log') and 'match local playable' in read('clean.log')
assert 'FAILED' not in read('preserved.log') and 'Aether.html: OK' in read('preserved.log')
assert read('verify.log').count('Aether.html: OK')==2
assert not data('results')['errors'] and not data('movement')['errors']
assert not data('stations')['errors'] and len(data('stations')['shots'])==10
assert len(data('stations')['report']['groups'])==9
assert len(data('mesh'))==9 and all(x['errors']==0 and x['flat']==0 for x in data('mesh').values())
assert data('orders')['meanLinearYByDiffuseOrder0to5'][5]>0 and data('orders')['surfaceTexels']==282
assert data('change')['no-bounce vs bounce']['fractionChanged5']>0.2 and data('change')['bounce vs radiance1920']['fractionChanged5']==0
assert not data('radiance')['errors'] and len(data('radiance')['frames'])==5
assert all(not f['glError'] and f['scale']==1 and f['bindings'] and f['target'][:2]==f['buffer'] and f['samples'][1]==4 for f in data('radiance')['frames'])
assert len(data('meter'))==4 and not any(f['err'] for f in data('meter'))
assert not data('reflections')['errors'] and all(r['pixels']>0 and r['err']==0 for r in data('reflections')['results'])
assert 'nb_read_frames=672' in read('walk.txt')
assert '390, 390, 10' in read('review.log') and '1360, 1360, 10' in read('review.log')
assert data('tour-current')['frames']==400 and data('tour-previous')['frames']==400
subprocess.run(['shasum','-a','256','-c','channels.sha'],check=True)
print('Technical evidence checked',actual)
