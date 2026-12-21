from session import *
import time
for i in range(20):
 srv=next((s for s in send('mcpServerStatus/list',dict(threadId=th,limit=100),next(seq))['data'] if s['name']=='tripo'),None)
 if srv and srv['tools']:break
 time.sleep(1)
if not srv or not srv['tools']:raise RuntimeError('Tripo unavailable')
tools=srv['tools']
names=list(tools)
print(len(names),srv['authStatus'],names)
items={k:dict(description=v['description'],inputs=v['inputSchema']) for k,v in tools.items() if any(f in k for f in ['rig','motion','anim','retarget','balance','price','cost','credit','export_model','estimate','account'])}
Path('proof/tripo.json').write_text(json.dumps(dict(auth=srv['authStatus'],names=names,animation=items),indent=1))
for k,v in items.items():print(k,list(v['inputs'].get('properties',{})),v['inputs'].get('required'))
print(items.get('tripo_list_motion_presets',{}).get('inputs'))
