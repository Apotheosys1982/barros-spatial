from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
order='MF-ALP-023'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon, headless Chrome and Playwright touch emulation'
published=P('proof/deploy.json').exists()
assert published and read('proof/deploy.json')['site_name']=='alpine-supernova'
ramps=read('proof/ramps.json')
assert ramps['checks']==344 and not ramps['issues']
assert ramps['courses']['air']==dict(gates=42,landings=14,boosts=14,pops=14)
h=read('proof/hurdles.json')
assert h['locations']==18 and h['checks']==576 and not h['failures'] and h['legacy']==13
ice=read('proof/ice.json')['after']
assert ice['views']==362 and ice['indexDrift']==0 and ice['worst']<.0001
bundle=next(P('web').glob('alpine-*.js'))
assert bundle.name in P('local/production.html').read_text()
assert hashlib.sha256(bundle.read_bytes()).hexdigest()==P('proof/live.sha256').read_text().split()[0]
assert all(v['below']==0 for c in read('proof/after.json').values() for v in c['views'].values())
for mode in ['web','app','live']:
 review=read('proof/'+mode+'-review.json')
 assert len(review['finishes'])==7 and all(v['complete'] and v['inside'] for v in review['finishes'])
 assert review['autopilot'].startswith('Autopilot') and not review['errors'] and review['miss']['active'] and review['recovered']['visible'] and review['recovered']['active']
 air=read('proof/'+mode+'-air.json')
 assert air['rival'] and not air['errors'] and air['first']['pop'] and air['touch'][0]['name']=='PerfectPop'
 check=read('proof/'+mode+'.json')
 assert len(check['cameras'])==5 and not check['errors'] and check['trick'] and check['tuck']
for f in P('web').glob('*'):
 if f.name!='_headers':assert (P.home()/'Desktop/ALPINE.app/Contents/Resources'/f.name).read_bytes()==f.read_bytes()
time=datetime.datetime.now(datetime.timezone.utc).isoformat()
entry=dict(schema_version=1,timestamp=time,work_order_id=order,
 operation='ALPINE 1.4.0 Replay finishes, stable ice and hurdles',
 method='Check film and recorded finishes in Chrome, compare terrain coordinates during both crossings, simulate hurdle outcomes, verify desktop resources and live Netlify deployment',
 input_references=['04_Engines/CapabilityForge/MF-ALP-022/README.md'],
 artifacts=[base+x for x in ['README.md','web/index.html','lab/src/finish.js','lab/src/hurdles.js','proof/ice.json','proof/hurdles.json','proof/ramps.json','proof/after.json','proof/app-review.json','proof/live-review.json','proof/deploy.json','proof/live.sha256']],
 observed_results=['All five films, a personal replay, a legacy recording and autopilot reached the end screen on each target','Zero index drift across 362 views','576 hurdle checks, 13 prior recordings and 344 ramp checks passed','Desktop resources matched the web release','Published '+read('proof/deploy.json')['deploy_id']],
 errors=['Playback formerly stopped on the last frame without visible navigation. Moving grid samples changed the shape of the ice edges.'],
 corrective_actions=['Show results independently of hidden playback controls and anchor Big Air snow rows in course coordinates.'],
 next_authorized_action='Retain previous build and await operator feedback.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.4.0',checks=['Sampled geometry and Chrome checks. No physical iPhone test','No artistic or sustained final-build FPS certification'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(label,impl,proof,pending=''):
 rows.append(dict(RequirementId='MF23.%02d'%(len(rows)+1),Section='Replay finishes, stable ice and hurdles',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable=''))
row('Finish expert films and personal replays with results and navigation','lab/src/finish.js lab/src/cinema.js lab/src/main.js lab/src/index.html src/ride.css','proof/live-review.json proof/app-review.json proof/live-expert-end.jpg proof/live-personal-end.jpg')
row('Reduce crevasse edge flicker','lab/src/forest.js lab/src/ground.glsl lab/src/contact.js lab/src/view.js src/ice.mjs','proof/ice.json proof/live-gap3-director.jpg proof/live-gap10-reverse.jpg')
row('Offer flat snow jump obstacles away from ramps with brief visual feedback and no loss of control','lab/src/hurdles.js lab/src/barriers.js lab/src/state.js lab/src/ghost.js lab/src/pacer.js lab/src/showcase.js lab/src/expert.json src/expert.mjs src/hurdle-test.mjs','proof/hurdles.json proof/expert.json proof/ramps.json proof/live-hurdle.jpg proof/live-review.json')
row('Netlify and desktop update','src/publish.sh src/desktop.sh web/index.html','proof/deploy.json proof/live.json proof/app.json')
paths=set(p for r in rows for p in r['EvidencePath']+r['ImplementationLocation'])
paths.update(['README.md'])
for folder in ['src','assets','art','proof','web','lab/src','archive']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · ALPINE Replay finishes, stable ice and hurdles',continues='MF-ALP-022',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
