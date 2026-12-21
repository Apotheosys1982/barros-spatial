"""Orchestrate real-time and independent images. Blind shots require an explicit frozen build."""
import argparse, hashlib, re, sys, os, subprocess, json, time, shutil
from pathlib import Path
os.chdir(Path(__file__).parent)
digest=lambda f:hashlib.sha256(Path(f).read_bytes()).hexdigest()
load=lambda p:json.loads(Path(p).read_text())
write=lambda p,obj:Path(p).write_text(json.dumps(obj,indent=2))
p=argparse.ArgumentParser()
p.add_argument('mode',choices=['development','holdout','swatch'])
p.add_argument('--freeze',help='full sha256 of accepted candidate')
p.add_argument('--only',nargs='+')
a=p.parse_args()
base=Path(os.getenv('REF_HOME','.scratch')).absolute()
base.mkdir(exist_ok=True)
py=base/'venv/bin/python'
if not py.exists():subprocess.run(['sh','bootstrap.sh'],check=True)
src=Path(os.getenv('SOURCE','../Solace-V2.html')).resolve()
suite=load('suite.json')
conditions=suite['development']
if a.mode=='holdout':
 assert not a.only and digest('holdout.lock')==Path('holdout.sha').read_text().split()[0]
 assert a.freeze==digest(src), 'Refuse unpinned acceptance build'
 # Locked JSON5 authority starts one decimal at .52. Retain the file byte-for-byte.
 spec=load('holdout.json')
 assert spec==json.loads(Path('holdout.lock').read_text().replace(',.52,',',0.52,'))
 conditions=spec['conditions']
 subprocess.run(['node','motion.mjs'],env={**os.environ,'FLIGHT':json.dumps(spec['motion']),'SOURCE':str(src)},check=True)
elif a.mode=='swatch':
 src=Path(os.getenv('TEST_BED','/tmp/lookforge10'))/'calibration.html'
 c=load(src.with_suffix('.json'))[0]
 conditions=[dict(id=c[0],camera=c[1:],sunOnly=True)]
if a.only:conditions=[v for v in conditions if v['id'] in a.only]
assert conditions
report=[]
for cond in conditions:
 start=time.monotonic()
 n=cond['id'];tier=cond.get('tier','preview');conf=suite['tiers'][tier]
 camera=cond.get('camera') or next(row[1:] for row in load('../cameras.json') if row[0]==cond['preset'])
 state={k:cond.get(k,0 if k=='door' else 1) for k in ['door','sunFactor']}
 state['sunOnly']=cond.get('sunOnly',False)
 tmp=base/('staging-'+a.mode)
 tmp.mkdir(exist_ok=True)
 write(tmp/'poses.json',[[n,*camera]])
 meta=n+'-snapshot.json'
 env={**os.environ,'REF_HOME':str(tmp),'CAMERAS':str(tmp/'poses.json'),'SOURCE':str(src),'SNAPSHOT':meta,'CONDITION':json.dumps(state),'WIDTH':str(conf['w']),'HEIGHT':str(conf['h'])}
 subprocess.run(['node','export.mjs',n],env=env,check=True)
 snap=load(meta)
 if a.mode=='holdout':assert snap['sourceHash']==a.freeze
 if a.mode!='swatch':
  assert any(l['type']=='DirectionalLight' and l['intensity']>0 for l in snap['lights'])
  assert any(l['type']=='PointLight' and l['intensity']>0 for l in snap['lights'])
  assert snap['incident']['sky'] and snap['incident']['horizon']
  assert any(m['name']=='Vanity mirror' for m in snap['materials'])
  assert len({m['id'] for m in snap['meshes']})==len(snap['meshes'])
 key=dict(snapshot={k:v for k,v in snap.items() if k!='sourceHash'},programs={k:digest(k) for k in ['trace.py','req.txt','suite.json','export.mjs']},condition=cond,raw=digest(tmp/(n+'.f16')))
 cache=hashlib.sha256(json.dumps(key,sort_keys=True).encode()).hexdigest()
 folder=Path('checkpoints');folder.mkdir(exist_ok=True)
 idx=folder/(cache+'.json')
 cmd=[str(py),'trace.py','--suffix',n+'-path','--tier',tier]
 if cond.get('crop'):cmd.extend(['--crop',*map(str,cond['crop'])])
 if cond.get('sunOnly'):cmd.extend(['--sun-only','--depth','2'])
 hit=idx.exists() and all(Path(f).is_file() and digest(f)==h for f,h in load(idx).items())
 if not hit:
  subprocess.run(cmd,env=env,check=True)
  outputs=[n+'-path.png',n+'-linear.npz',n+'-path.json']
  if 'crop' in cond:outputs.append(n+'-rt-crop.png')
  write(idx,{f:digest(f) for f in outputs})
 r=load(n+'-path.json')
 assert snap['geometryHash']==r['shots'][0]['snapshot'] and len({m['id'] for m in snap['meshes']})==len(snap['meshes'])
 steps=r['shots'][0]['passes']
 row=dict(id=n,cacheHit=hit,key=cache,build=snap['sourceHash'],path_origin=r['build'],seconds=time.monotonic()-start,tier=tier,geometry=snap['geometryHash'],spp=steps[-1]['spp'],seed_convergence=steps[-1]['converged'],linear_delta=steps[-1]['linear_rt']['absolute_mean'],display_delta=steps[-1]['display_rt'])
 report.append(row);print('verified',row,flush=True)
 write(a.mode+'-results.json',report)
 shutil.rmtree(tmp)
