from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
order='MF-ALP-021'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon, headless Chrome and Playwright touch emulation'
published=P('proof/deploy.json').exists()
assert published and read('proof/deploy.json')['site_name']=='alpine-supernova'
ramps=read('proof/ramps.json')
assert ramps['checks']==344 and not ramps['issues']
assert ramps['courses']['air']==dict(gates=42,landings=14,boosts=14,pops=14)
assert all(d['score']==d['gates'] and len(d['air'])==(14 if id=='air' else 18) for id,d in read('proof/expert.json').items())
assert all(v['below']==0 for c in read('proof/after.json').values() for v in c['views'].values())
for mode in ['web','app','live']:
 air=read('proof/'+mode+'-air.json')
 assert air['rival'] and not air['errors'] and air['first']['pop'] and air['touch'][0]['name']=='PerfectPop'
 check=read('proof/'+mode+'.json')
 assert len(check['cameras'])==5 and not check['errors'] and check['trick'] and check['tuck']
for f in P('web').glob('*'):
 if f.name!='_headers':assert (P.home()/'Desktop/ALPINE.app/Contents/Resources'/f.name).read_bytes()==f.read_bytes()
time=datetime.datetime.now(datetime.timezone.utc).isoformat()
entry=dict(schema_version=1,timestamp=time,work_order_id=order,
 operation='ALPINE 1.3.0 Big Air and timed takeoffs',
 method='Physics simulation, Chrome input, layout and replay checks on desktop, offline web and Netlify',
 input_references=['04_Engines/CapabilityForge/MF-ALP-020/README.md'],
 artifacts=[base+x for x in ['README.md','web/index.html','web/trail-air.jpg','proof/ramps.json','proof/expert.json','proof/web-air.json','proof/app-air.json','proof/live-air.json','proof/deploy.json']],
 observed_results=['344 matched takeoff trials','Big Air expert hit all 42 gates, 14 pads and 14 timed jumps','Touch success in Chrome on desktop bundle, offline web and Netlify','Published '+read('proof/deploy.json')['deploy_id']],
 errors=['Early oblique shot revealed distant terrain at end of ice wall.'],corrective_actions=['Tapered crevasses within snowfield and inspected revised director view.'],
 next_authorized_action='Retain previous build and await operator feedback.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.3.0',checks=['Static release checks and browser tests only','No artistic or sustained final-build FPS certification'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(label,impl,proof,pending=''):
 rows.append(dict(RequirementId='MF21.%02d'%(len(rows)+1),Section='Big Air',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable=''))
row('Big Air as a fifth playable trail with a full hero','lab/src/route.js lab/src/air.js lab/src/trails.js src/hero.mjs web/trail-air.jpg','proof/live-hero.jpg proof/live-air.json proof/expert.json')
row('Two glacial crossings and longer aerial practice','lab/src/forest.js lab/src/ground.glsl lab/src/state.js lab/src/lenses.js','proof/live-airtest-1600.jpg proof/after.json proof/ramps.json')
row('Timed takeoff on all courses and modes','lab/src/main.js lab/src/state.js src/air-test.mjs','proof/ramps.json proof/app-air.json proof/live-air.json')
row('Netlify and desktop update','src/publish.sh src/desktop.sh web/index.html','proof/deploy.json proof/live.json proof/app.json')
paths=set(p for r in rows for p in r['EvidencePath']+r['ImplementationLocation'])
paths.update(['README.md'])
for folder in ['src','assets','art','proof','web','lab/src','archive']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · ALPINE Big Air and timed takeoffs',continues='MF-ALP-020',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
