from session import *
import time
for i in range(15):
 if any('tripo_list_motion_presets' in s['tools'] for s in send('mcpServerStatus/list',dict(threadId=th,limit=100),next(seq))['data']):break
 time.sleep(1)
from collections import Counter
token=None
motions=[]
for _ in range(30):
 r=call('list_motion_presets',page_size=50,**({'page_token':token} if token else {}))
 motions.extend(r['motions'])
 token=r.get('next_page_token')
 if not token:break
assert not token and len(set(x['motion_id'] for x in motions))==len(motions)
Path('proof/presets.json').write_text(json.dumps(motions,indent=1))
print(len(motions),Counter(x['topology'] for x in motions))
