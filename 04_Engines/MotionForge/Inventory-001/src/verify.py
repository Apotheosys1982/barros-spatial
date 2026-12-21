import hashlib,json,sys
from pathlib import Path as P
sys.path.insert(0,str(P('../../..').resolve()))
import lab
def read(f):return json.loads(P(f).read_text())
assert len(read('proof/tripo.json')['names'])==40
presets=read('proof/presets.json')
assert len({x['motion_id'] for x in presets})==106 and sum(x['topology']=='biped' for x in presets)==101
assert read('proof/cost.json')['paidTasksSubmitted']==0
r=read('proof/rigify.json')
assert r['deform']==160 and r['weighted']==362 and r['peakMotion']>.05
assert read('proof/native.json')['clothZ'][-1]<-.1
assert read('proof/libraries.json')['names']==85
t=read('proof/retarget.json')
assert len(t['mapping'])==52 and len(t['frameMaxDisplacement'])==33
p=read('proof/playback.json')
assert p['bones']==65 and p['tracks']==195 and p['max']>.1 and p['meshCount']==2
assert read('proof/frozen.json')['verifiedArchivedFiles']==2532
journal=P('../../../12_BlackBox/events.jsonl')
before=hashlib.sha256(journal.read_bytes()).digest()
lab.resume()
assert before==hashlib.sha256(journal.read_bytes()).digest()
old=next(json.loads(l) for l in journal.read_text().splitlines() if json.loads(l)['verification_status']=='published reference')
try:lab.validate('event',old)
except ValueError:pass
else:raise AssertionError('New writes must still reject invalid labels')
print('Inventory, fixtures, GLB, archive and read-only recovery assertions passed. Invalid new event rejected.')
