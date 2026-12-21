from pathlib import Path as P
import hashlib,re,subprocess,json
base="https://alpine-supernova.netlify.app/"
dest=P.home()/'Desktop/ALPINE Avalanche Crown.app/Contents/Resources'
files={}
def sha(b): return hashlib.sha256(b).hexdigest()
for f in sorted(P('web').glob('*')):
 if f.name=='_headers':continue
 local=f.read_bytes()
 assert (dest/f.name).read_bytes()==local
 if f.suffix=='.js':
  proc=subprocess.Popen(['curl','-fsSL','--retry','2',base+f.name],stdout=subprocess.PIPE)
  h=hashlib.sha256()
  while True:
   b=proc.stdout.read(128*1024)
   if not b:break
   h.update(b)
  assert proc.wait()==0
  observed=h.hexdigest()
 else:
  data=subprocess.check_output(['curl','-fsSL','--retry','2',base+f.name])
  if f.name=='index.html':data=re.sub(rb'\n<!-- This site is hosted on Netlify.*?-->',b'',data,flags=re.S)
  observed=sha(data)
 files[f.name]=dict(bytes=len(local),sha256=sha(local),match=observed==sha(local))
 print(f.name,files[f.name]['match'],flush=True)
P('proof/site-integrity.json').write_text(json.dumps(files,indent=2))
assert all(t['match'] for t in files.values())
