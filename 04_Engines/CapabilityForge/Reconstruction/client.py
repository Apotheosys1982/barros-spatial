from pathlib import Path
from gradio_client import Client,handle_file
from hashlib import sha256
import sys,json,time,os,shutil
assert sys.argv[1:]==['--submit-front']
root=Path.cwd()
src=root/'input/front-cutout.png'
dest=root/'local/TRELLIS.glb'
if dest.exists(): raise SystemExit('Keep previously retrieved result')
client=Client('https://microsoft-trellis-2.hf.space/',download_files=str(root/'local'),verbose=False,analytics_enabled=False)
t=time.monotonic()
doc={'input':sha256(src.read_bytes()).hexdigest(),'host':client.src,'seed':0,'settings':'default 1024'}
try:
 print('Preprocess',flush=True)
 img=client.predict(handle_file(str(src)),api_name='/preprocess_image')
 print('Reconstruct',flush=True)
 out=client.predict(image=handle_file(img),seed=0,api_name='/generate_glb')
 data=Path(out).read_bytes()
 assert data[:4]==b'glTF' and int.from_bytes(data[8:12],'little')==len(data)
 dest.write_bytes(data)
 doc.update(sha256=sha256(data).hexdigest(),bytes=len(data))
except Exception as e:
 doc['failure']=str(e)[:400]
 raise
finally:
 doc['elapsed']=time.monotonic()-t
 Path('proof/hosted-%d.json'%time.time()).write_text(json.dumps(doc,indent=2))
