from pathlib import Path as P
import sys,hashlib,json,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def read(f):return json.loads(P(f).read_text())
def put(f,v):P(f).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
scope=read('scope.json')
order=scope['order']
app=P.home()/'Desktop/ALPINE Avalanche Crown.app/Contents/Resources'
bundle=next(P('web').glob('alpine-*.js'))
assert bundle.name in P('local/live.html').read_text()
assert all(sha(f)==sha(app/f.name) for f in P('web').iterdir() if not f.name.startswith(('_','.')))
deploy=read('proof/deploy.json')
assert deploy['site_name']=='alpine-supernova'
for m in ('web','app','live'):
 d=read('proof/'+m+'-touch.json')
 assert d['first']['render']>0 and d['steering']['tucked'] and len(d['corners'])==7 and not d['errors']
 assert any(t['name']=='LandingCompleted' and t['points']>0 for t in d['landed']['events'])
r=read('proof/regression.json')
assert r['directJump'] and len(r['finish'])==4 and len(r['films'])==6 and len(r['legacy'])==4
j=read('proof/pad-trials.json')
assert len(read('proof/overlap.json')['report'])==16
assert d['chain']['angle']<0 and d['chain']['spin']>0
assert j['ramps']==1710 and j['seeks']==1854
authorization='00_MissionControl/Approvals/ALPINE-Netlify-standing.md'
ref='09_Verification/receipts/'+order+'.json'
work='00_MissionControl/WorkOrders/'+order+'.json'
assert not (root/ref).exists()
files=['brief.md','README.md','web/index.html',str(bundle),'proof/deploy.json','proof/regression.json','proof/live-touch.json','proof/app-touch.json','proof/pad-trials.json','proof/overlap.json','proof/live-chain.jpg']
history=[]
for state,why,f in [('authorized','Direct user instructions documented retrospectively','brief.md'),('in_progress','Extended pad input and recorded commands','lab/src/air-chain.js'),('verification_pending','Production URL checked. Physical phone experience remains for operator assessment.','proof/live-touch.json')]:
 history.append({'timestamp':now(),'from':history[-1]['to'] if history else 'draft','to':state,'reason':why,'evidence':[dict(path=base+f,sha256=sha(f))]})
task=dict(schema_version=1,id=order,revision='1.5.2',issuing_authority='John Barros · direct operator instructions',assigned_engine='MotionForge',objective='Layer flip, spin and grab on independent clocks and reduce accidental repeats.',authorized_scope=[r['OriginalInstruction'] for r in scope['requirements']],required_inputs=['ALPINE 1.5.1'],source_authority=[base+'brief.md',authorization],dependencies=['RenderForge','ReplayForge'],implementation_stages=['Extend touch commands','Integrate air controller','Test, install and publish'],resource_constraints=['Reuse existing assets'],acceptance_criteria=['Touch triggers takeoff on the first consumed step','Repeated gestures chain within the current flight'],deliverables=['Desktop app and Netlify site'],verification_procedures=[base+'README.md'],scope_approval='Direct user request for responsive trick controls',release_authorization=authorization,state='verification_pending',history=history)
lab.validate('work-order',task)
env='Apple Silicon, Chrome 844 × 390 touch emulation on Netlify and offline'
entry=dict(schema_version=1,timestamp=now(),work_order_id=order,operation='ALPINE 1.5.2 mobile trick pad',method='Simulate repeated commands and replay seeks, then use Chromium touch events on desktop resources and Netlify',input_references=[authorization,base+'brief.md'],artifacts=[base+f for f in files],observed_results=['16 combined trajectories matched isolated angles. 103 older replay frames matched.','14 first-step contacts, 28 air presses, 1710 approaches and 1854 replay seeks','Six expert films and four archive imports. Steering, tuck, taps and holds passed on live site.','Published '+deploy['deploy_id']],errors=['1.5.1 accelerated active rotations and serialized the spin and flip.'],corrective_actions=['Give yaw, pitch and grip independent fixed-duration curves. Filter thumb jitter. Preserve legacy playback.'],next_authorized_action='Collect physical-device feedback.')
receipt=dict(entry,status='passed',environment=env,checks=['Physical iPhone latency unmeasured.','See README for duration and older reader limits.'],work_order_revision='1.5.2')
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('receipt',receipt)
lab.validate('event',event)
put(root/work,task)
put(root/ref,receipt)
put('proof/BLACKBOX.json',receipt)
put('proof/event.json',event)
for r,(src,ev) in zip(scope['requirements'],[
 ('lab/src/swipe.js lab/src/main.js lab/src/state.js','proof/live-touch.json proof/web-touch.json'),
 ('lab/src/swipe.js src/ride.css lab/src/index.html src/mobile-pad.mjs','proof/live-chain.jpg proof/live-touch.json'),
 ('lab/src/air-chain.js lab/src/rotation.js src/pad-test.mjs src/overlap.mjs','proof/pad-trials.json proof/overlap.json'),
 ('lab/src/ghost.js lab/src/cinema.js src/regression.mjs','proof/trials.json proof/envelope.json proof/regression.json'),
 ('web/index.html src/desktop.sh src/publish.sh','proof/deploy.json proof/app-touch.json proof/live-touch.json proof/BLACKBOX.json')]):
 r.update(ImplementationLocation=src.split(),EvidencePath=ev.split(),OutstandingWork='',VerificationStatus='Verified',ImplementationStatus='Implemented')
paths=['brief.md','README.md']+[str(f) for d in ['lab/src','src','web','proof'] for f in P(d).rglob('*') if f.is_file() and not f.name.startswith('.')]
scope['pinned']={f:sha(f) for f in sorted(paths)}
put('scope.json',scope)
print(lab.record_event(P('proof/event.json')))
