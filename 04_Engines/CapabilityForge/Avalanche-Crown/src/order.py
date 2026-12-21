from pathlib import Path as P
import hashlib,json,datetime,sys
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def evidence(f):
 return dict(path=f,sha256=hashlib.sha256((root/f).read_bytes()).hexdigest())
id='ALPINE-AVALANCHE-CROWN-001'
dest=root/'00_MissionControl'/'WorkOrders'/(id+'.json')
if dest.exists():sys.exit('Work order already recorded')
history=[]
def record(state,reason,files):
 history.append({'timestamp':datetime.datetime.now(datetime.timezone.utc).isoformat(),'from':history[-1]['to'] if history else 'draft','to':state,'reason':reason,'evidence':[evidence(f) for f in files]})
record('authorized','Recorded from direct operator work order and subsequent Netlify amendment. Timestamps indicate retrospective ledger entry.',[base+'brief.md'])
record('in_progress','Separate revision from the five-trail release.',[base+'lab/src/crown.js','04_Engines/MotionForge/FinishForge/finish.mjs'])
record('verification_pending','Live and packaged checks available. Technical and artistic review are separate.',[base+'proof/deploy.json',base+'proof/live-smoke.json',base+'proof/app-smoke.json'])
data=dict(schema_version=1,id=id,revision='1.5.0',issuing_authority='John P. Barros III · direct operator work order',assigned_engine='MotionForge',objective='Build Avalanche Crown, two expert spectator riders and a cinematic post-finish carve.',
authorized_scope=[x['OriginalInstruction'] for x in json.loads(P('scope.json').read_text())['requirements']],required_inputs=['MF-ALP-023','Approved Supernova riders and visual system'],source_authority=[base+'brief.md',base+'proof/inspiration/'],dependencies=['RenderForge','ReplayForge','MotionForge','GameAudioForge'],implementation_stages=['Preserve 1.4.0','Course and presentation controllers','Verify mobile release','Record qualification and operator review'],resource_constraints=['Reuse local dependencies and existing assets. No cloud inference or Tripo spend. 8 GB target.'],acceptance_criteria=['Unique course lengths. Crown at least 1.6 times previous and revised longest alternative.','Control during flight, safe landing and post-crossing result lock.','Visual review by operator remains required.'],deliverables=['Offline app, Netlify game, videos, measurements and engine documentation'],verification_procedures=[base+'README.md'],scope_approval='Direct conversation · ALPINE-AVALANCHE-CROWN-001',release_authorization='Direct subsequent instruction to publish on Netlify and deliver to the desktop',state=history[-1]['to'],history=history)
lab.validate('work-order',data)
dest.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
