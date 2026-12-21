from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
order='MF-ALP-014'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon, headless Chrome and Playwright touch emulation'
deploy=read('proof/deploy.json')
assert deploy['site_name']=='alpine-supernova'
assert len(read('proof/rules.json')['runs'])==72
for mode in ['web','app','live']:
 check=read('proof/'+mode+'.json')
 assert not check['errors'] and check['film'][2]==66 and check['runs'][0]['points']==910
for f in P('web').glob('*'):
 if f.name!='_headers':assert (P.home()/'Desktop/ALPINE.app/Contents/Resources'/f.name).read_bytes()==f.read_bytes()
time=datetime.datetime.now(datetime.timezone.utc).isoformat()
entry=dict(schema_version=1,timestamp=time,work_order_id=order,
 operation='ALPINE 1.2 extended trails and expert demos',
 method='Fixed-tick simulation, recorded input planning, touch emulation, app and production checks',
 input_references=['04_Engines/CapabilityForge/MF-ALP-013/README.md'],
 artifacts=[base+x for x in ['README.md','web/index.html','proof/expert.json','proof/rules.json','proof/app.json','proof/live.json','proof/deploy.json','proof/ALPINE-Expert.mp4']],
 observed_results=['72 long runs, 32 bank sides, 8 trick combinations and a prior length replay','Four expert recordings cleared all 219 gates and 84 boosts','Published '+deploy['deploy_id']],
 errors=['Early layouts placed pads under airborne paths'],
 corrective_actions=['Moved pads to accessible stretches and tested contact on all four courses'],
 next_authorized_action='Preserve both releases and await operator feedback.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.2.0',checks=['Static release checks and browser tests only','No artistic or sustained final-build FPS certification'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(label,impl,proof,pending=''):
 rows.append(dict(RequirementId='MF14.%02d'%(len(rows)+1),Section='Extended trails',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable=''))
row('Swipe between individual course hero frames','lab/src/trails.js src/menu.css','proof/live.json web/trail-ridge.jpg web/trail-park.jpg web/trail-kestrel.jpg web/trail-basin.jpg')
row('Triple all trails and retain jumps, boosts and paired banks','lab/src/route.js lab/src/state.js lab/src/forest.js','proof/rules.json')
row('Swipe to link moves and toggle tuck','lab/src/swipe.js lab/src/main.js','proof/web.json proof/app.json proof/live.json')
row('Strategic braking and expert lines with camera cuts','src/expert.mjs lab/src/showcase.js lab/src/cinema.js','proof/expert.json proof/movie.json proof/ALPINE-Expert.mp4')
row('Desktop and Netlify release','web/index.html src/publish.sh src/desktop.sh','proof/live.json proof/app.json proof/deploy.json')
paths=set(p for r in rows for p in r['EvidencePath']+r['ImplementationLocation'])
paths.update(['README.md'])
for folder in ['src','assets','art','proof','web','lab/src','archive']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · ALPINE Extended Trails',continues='MF-ALP-013',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
