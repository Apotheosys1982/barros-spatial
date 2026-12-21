"""Frozen supplemental tests. Run from the unpacked V2 tree with the base source archive and the reference Python environment."""
from pathlib import Path
import json,hashlib,shutil,os,subprocess,tempfile
here=Path(__file__).resolve().parent
os.chdir(here)
base=here.parents[1]
src=base/'reference'
product=base/'Continuity.html'
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
assert sha('plan.json')==Path('plan.sha').read_text().split()[0]
plan=json.loads(Path('plan.json').read_bytes())
assert sha(product)==plan['build']
for p in ['trace.py','export.mjs']: shutil.copy(src/p,p)
for c in plan['conditions']:
 n=c['name']
 cfg=json.loads((src/'suite.json').read_bytes())
 cfg['tiers']['qualification']['batches']=c['batches']
 Path('suite.json').write_text(json.dumps(cfg))
 Path(n+'-pose.json').write_text(json.dumps([[n,*c['camera']]]))
 with tempfile.TemporaryDirectory() as tmp:
  env=dict(os.environ,REF_HOME=tmp,SOURCE=str(product),SNAPSHOT=n+'-metadata.json',CAMERAS=n+'-pose.json',WIDTH='1280',HEIGHT='720',CONDITION=json.dumps({k:c[k] for k in ['door','sunFactor']}))
  subprocess.run(['node','export.mjs',n],env=env,check=True)
  doc=json.loads(Path(env['SNAPSHOT']).read_text())
  assert doc['sourceHash']==plan['build'] and doc['cameras'][0]['error']==0
  if n=='reflection': assert doc['cameras'][0]['mirrorRenders']==1
  subprocess.run([str(src/'.scratch/venv/bin/python'),'trace.py','--spp','4096','--stratified','--crop',*map(str,c['crop']),'--tier','qualification','--suffix',n+'-path','--seed',str(c['seed'])],env=env,check=True)
