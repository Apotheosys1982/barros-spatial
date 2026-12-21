"""Orchestrate real-time and independent images. Blind shots require an explicit frozen build."""
import argparse, hashlib, os, subprocess, json, time, shutil, tempfile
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
assert py.is_file(), 'Missing local reference interpreter'
src=Path(os.getenv('SOURCE','../Arroyo.html')).resolve()
suite=load('suite.json')
conditions=suite['development']
if a.mode=='holdout':
 assert not a.only and digest('holdout.lock')==Path('holdout.sha').read_text().split()[0]
 assert a.freeze==digest(src), 'Refuse unpinned acceptance build'
 spec=load('holdout.json')
 assert spec==load('holdout.lock')
 assert suite['tiers']['preview']==spec['tier']
 assert all(suite['convergence'][k]==v for k,v in spec['convergence'].items())
 # A retry of an interrupted run must use the very same frozen build.
 marker=Path('holdout.build')
 if marker.exists():assert marker.read_text().strip()==a.freeze
 else:marker.write_text(a.freeze+'\n')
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
 state['roi']=cond.get('roi')
 assert shutil.disk_usage(base).free>300*1024**2, 'Insufficient space for snapshot and reserve'
 with tempfile.TemporaryDirectory(dir=base,prefix='staging-'+a.mode+'-') as d:
  tmp=Path(d)
  write(tmp/'poses.json',[[n,*camera]])
  meta=n+'-snapshot.json'
  env={**os.environ,'REF_HOME':str(tmp),'CAMERAS':str(tmp/'poses.json'),'SOURCE':str(src),'SNAPSHOT':meta,'CONDITION':json.dumps(state),'WIDTH':str(conf['w']),'HEIGHT':str(conf['h'])}
  subprocess.run(['node','export.mjs',n],env=env,check=True)
  snap=load(meta)
  if a.mode=='holdout':assert snap['sourceHash']==a.freeze
  if a.mode!='swatch':
   assert snap['grove']=='mesh'
   assert any(m['assembly']=='terrain' and 'Residential context' in m['name'] for m in snap['meshes']), 'Missing residential context'
   assert any(m['assembly']=='planting' and len(m['list'])>1 for m in snap['meshes'])
   assert any(m['name']=='glass' for m in snap['materials'])
   if n in ('facade','blind-glass'):
    assert snap['cameras'][0].get('facade',{}).get('active'), 'Planar facade not active in comparison'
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
  shot=r['shots'][0]
  assert shot['display_adapter_MAE']<1, 'Runtime display transform differs from comparison'
  row=dict(facade=snap['cameras'][0].get('facade'),clear=snap['cameras'][0].get('clear'),contextGeometry=[v['name'] for v in snap['meshes'] if v['assembly']=='terrain'],roi=steps[-1].get('roi'),adapterDelta=shot['display_adapter_MAE'],peakRSS=shot['peak_rss'],instanceCount=sum(len(v['list']) for v in snap['meshes']),id=n,cacheHit=hit,key=cache,build=snap['sourceHash'],path_origin=r['build'],seconds=time.monotonic()-start,tier=tier,geometry=snap['geometryHash'],spp=steps[-1]['spp'],seed_convergence=steps[-1]['converged'],linear_delta=steps[-1]['linear_rt']['absolute_mean'],display_delta=steps[-1]['display_rt'])
  report.append(row);print('verified',row,flush=True)
  write(a.mode+'-results.json',report)
