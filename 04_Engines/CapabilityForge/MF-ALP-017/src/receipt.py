from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
order='MF-ALP-017'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon, headless Chrome and Playwright touch emulation'
deploy=read('proof/deploy.json')
assert deploy['site_name']=='alpine-supernova'
for mode in ['web','app','live']:
 check=read('proof/'+mode+'.json')
 assert not check['errors'] and len(check['runs'])==5 and check['tuck'] and check['trick'] and len(check['cameras'])==4
before=read('proof/before.json')
after=read('proof/after.json')
assert len(after)==4 and all(len(c['landings'])==18 for c in after.values())
assert all(v['below']==0 and v['min']>=.59 for c in after.values() for v in c['views'].values())
assert before['ridge']['views']['landscape']['min']<0
for f in P('web').glob('*'):
 if f.name!='_headers':assert (P.home()/'Desktop/ALPINE.app/Contents/Resources'/f.name).read_bytes()==f.read_bytes()
time=datetime.datetime.now(datetime.timezone.utc).isoformat()
entry=dict(schema_version=1,timestamp=time,work_order_id=order,
 operation='ALPINE 1.2.3 HUD and camera clearance',
 method='Expert camera simulation and Chrome touch tests on local build, desktop resources and Netlify',
 input_references=['04_Engines/CapabilityForge/MF-ALP-016/README.md'],
 artifacts=[base+x for x in ['README.md','web/index.html','proof/web.json','proof/app.json','proof/live.json','proof/deploy.json','proof/before.json','proof/after.json','proof/landings.jpg']],
 observed_results=['5 HUD layouts on each target with transparent controls','Zero underground camera samples across 4 expert runs and 2 aspect ratios','Published '+deploy['deploy_id']],
 errors=[],corrective_actions=[],
 next_authorized_action='Retain previous build and await operator feedback.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.2.3',checks=['Static release checks and browser tests only','No artistic or sustained final-build FPS certification'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(label,impl,proof,pending=''):
 rows.append(dict(RequirementId='MF17.%02d'%(len(rows)+1),Section='Race HUD and terrain clearance',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable=''))
row('Borderless translucent HUD and clear center','lab/src/index.html src/ride.css src/check.mjs','proof/web.json proof/app.json proof/live.json proof/live-touchdown.jpg')
row('Prevent the director dipping under terrain on landing','lab/src/clearance.js lab/src/lenses.js src/clearance.mjs','proof/before.json proof/after.json proof/landings.jpg proof/live-ridge-fixed.jpg')
row('Desktop and Netlify release','web/index.html src/publish.sh src/desktop.sh','proof/live.json proof/app.json proof/deploy.json')
paths=set(p for r in rows for p in r['EvidencePath']+r['ImplementationLocation'])
paths.update(['README.md'])
for folder in ['src','assets','art','proof','web','lab/src','archive']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · ALPINE Clear Sightlines',continues='MF-ALP-016',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
