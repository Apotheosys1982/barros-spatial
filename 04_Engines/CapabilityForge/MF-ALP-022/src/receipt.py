from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
order='MF-ALP-022'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon, headless Chrome and Playwright touch emulation'
published=P('proof/deploy.json').exists()
assert published and read('proof/deploy.json')['site_name']=='alpine-supernova'
ramps=read('proof/ramps.json')
assert ramps['checks']==344 and not ramps['issues']
assert ramps['courses']['air']==dict(gates=42,landings=14,boosts=14,pops=14)
summary=read('proof/contact.json')
assert all(a['all']['n']==122 and a['takeoffs']['n']==86 and a['all']['high']<=10 and a['all']['low']>=-15 for a in summary['after'].values())
assert summary['after']['male']['powderTuck']['rearHalf']<=2
assert all(summary['after'][who]['all']['rearHalf'] < old['all']['rearHalf'] for who,old in summary['before'].items())
bundle=next(P('web').glob('alpine-*.js'))
assert bundle.name in P('local/production.html').read_text()
assert hashlib.sha256(bundle.read_bytes()).hexdigest()==P('proof/live.sha256').read_text().split()[0]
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
 operation='ALPINE 1.3.1 Board contact',
 method='Matched skinned board samples against rendered triangles, replay tests, offline desktop resources and Netlify browser checks',
 input_references=['04_Engines/CapabilityForge/MF-ALP-021/README.md'],
 artifacts=[base+x for x in ['README.md','web/index.html','lab/src/contact.js','proof/comparison.jpg','proof/contact.json','proof/ramps.json','proof/after.json','proof/app.json','proof/live.json','proof/deploy.json','proof/live.sha256']],
 observed_results=['366 matched states per build including 86 ramp approaches per representation','Rear running surface maximum positive clearance in three reconstructed male Powder tuck cases fell from 11 mm to 2 mm','344 matched jump trials passed','Desktop resources matched the web release','Published '+read('proof/deploy.json')['deploy_id']],
 errors=['The original slope estimate missed bank and deck curvature. The initial correction still left gaps along sharp ramp crests.'],
 corrective_actions=['Sample rendered snow triangles and adjust loaded shape and pivot. Round the visible lip and verify every ramp approach.'],
 next_authorized_action='Retain previous build and await operator feedback.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.3.1',checks=['Sampled geometry and Chrome checks. No physical iPhone test','No artistic or sustained final-build FPS certification'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(label,impl,proof,pending=''):
 rows.append(dict(RequirementId='MF22.%02d'%(len(rows)+1),Section='Board contact',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable=''))
row('Seat the board on snow while tucked and untucked','lab/src/contact.js lab/src/poses.js lab/src/kinematics.js lab/src/athlete.js lab/src/female.js','proof/contact-before.json proof/contact-after.json proof/contact.json proof/comparison.jpg')
row('Align board and shadow on banks, at ramp lips and during recovery','lab/src/view.js lab/src/pacer.js lab/src/forest.js lab/src/route.js lab/src/snow.js lab/src/clearance.js','proof/after.json proof/contact.json proof/ramps.json proof/live-air.json')
row('Netlify and desktop update','src/publish.sh src/desktop.sh web/index.html','proof/deploy.json proof/live.json proof/app.json')
paths=set(p for r in rows for p in r['EvidencePath']+r['ImplementationLocation'])
paths.update(['README.md'])
for folder in ['src','assets','art','proof','web','lab/src','archive']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · ALPINE Board contact',continues='MF-ALP-021',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
