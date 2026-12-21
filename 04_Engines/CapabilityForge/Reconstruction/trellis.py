"""Explicitly opt in to sending the approved front cutout to Microsoft's hosted demo."""
from pathlib import Path
import httpx, json, hashlib, sys, time, uuid
from urllib.parse import quote
base='https://microsoft-trellis-2.hf.space/gradio_api/'
if sys.argv[1:]!=['--submit-front']: raise SystemExit('Specify --submit-front only with approval to upload input/front-cutout.png')
client=httpx.Client(timeout=120)
session=uuid.uuid4().hex
def checked(res):
 if not res.is_success: raise RuntimeError((res.status_code,res.text[:360]))
 return res
def call(name,args):
 response=checked(client.post(base+'call/'+name,json={'session_hash':session,'data':args}))
 eid=response.json()['event_id']
 print('Waiting for',name,flush=True)
 with client.stream('GET',base+'call/'+name+'/'+eid,timeout=280) as s:
  s.raise_for_status()
  for line in s.iter_lines():
   if line.startswith('event: '): event=line[7:]
   elif line.startswith('data: '):
    if event=='error': raise RuntimeError(name+' '+line[:320])
    if event=='complete': return json.loads(line[6:])[0]
 raise RuntimeError('incomplete '+name)
src=Path('input/front-cutout.png')
dest=Path('local/TRELLIS.glb')
if dest.exists():raise SystemExit('Preserve existing GLB')
start=time.monotonic()
params=[0,'1024',7.5,.7,12,5.,7.5,.5,12,3.,1.,0.,12,3.,300000,2048]
doc=dict(demo=base,sha256=hashlib.sha256(src.read_bytes()).hexdigest(),params=params)
try:
 upload=checked(client.post(base+'upload',files={'files':('rider.png',src.read_bytes(),'image/png')})).json()[0]
 print('Uploaded approved front cutout',flush=True)
 item=call('preprocess_image',[{'path':upload,'orig_name':'rider.png','meta':{'_type':'gradio.FileData'}}])
 result=call('generate_glb',[item]+params)
 data=checked(client.get(base+'file='+quote(result['path']))).content
 if data[:4]!=b'glTF' or len(data)!=int.from_bytes(data[8:12],'little'):raise RuntimeError('Invalid GLB')
 dest.write_bytes(data)
 doc.update(glb=hashlib.sha256(data).hexdigest(),bytes=len(data))
except Exception as e:
 doc['failure']=str(e)[:450]
 print(doc['failure'])
 raise SystemExit(1)
finally:
 doc.update(seconds=time.monotonic()-start)
 Path('proof/trellis-'+session[:8]+'.json').write_text(json.dumps(doc,indent=2))
