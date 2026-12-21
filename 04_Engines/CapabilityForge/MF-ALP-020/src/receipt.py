from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
order='MF-ALP-020'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon, headless Chrome and Playwright touch emulation'
published=P('proof/deploy.json').exists()
assert published and read('proof/deploy.json')['site_name']=='alpine-supernova'
speed=read('proof/physics.json')
assert len(speed['steady'])==15 and min(d['min'] for d in speed['steady'])>=85 and speed['launchMs']==100
assert all(d['score']==d['gates'] and len(d['air'])==18 for d in read('proof/expert.json').values())
assert all(v['below']==0 for c in read('proof/after.json').values() for v in c['views'].values())
for mode in ['web','app']+(['live'] if published else []):
 phone=read('proof/'+mode+'-phone.json')
 assert len(phone['runs'])==3 and not phone['errors']
 assert all(t['afterTap']['height']>0 and t['retouch']['grab']=='Weddle' and t['retouch']['starts']==1 for t in phone['runs'])
 pad=read('proof/'+mode+'-pad.json')
 assert len(pad['runs'])==9 and all(d['down']['jumps']==1 for d in pad['runs'])
 assert pad['chain']['turns']==1 and pad['chain']['flip']==1 and pad['chain']['grab']=='Weddle'
 assert pad['both']['steer']>.1 and pad['both']['jumps']==1 and not pad['errors']
 check=read('proof/'+mode+'.json')
 assert not check['errors'] and len(check['menus'])>=22 and check['tuck'] and check['trick']
 assert all(m['through'] and m['first'] and m['inside'] for m in check['menus'])
assert len(read('proof/app-views.json')['menus'])>=9
for f in P('web').glob('*'):
 if f.name!='_headers':assert (P.home()/'Desktop/ALPINE.app/Contents/Resources'/f.name).read_bytes()==f.read_bytes()
time=datetime.datetime.now(datetime.timezone.utc).isoformat()
entry=dict(schema_version=1,timestamp=time,work_order_id=order,
 operation='ALPINE 1.2.6 Speed, watermark and trick control',
 method='Physics simulation, Chrome input, layout and replay checks on desktop, offline web and Netlify',
 input_references=['04_Engines/CapabilityForge/MF-ALP-019/README.md'],
 artifacts=[base+x for x in ['README.md','web/index.html','proof/web.json','proof/app.json','proof/app-views.json','proof/app-clean.jpg','proof/app-chain.jpg','proof/app-pad.json']+(['proof/live-pad.json','proof/live.json','proof/deploy.json'] if published else [])],
 observed_results=['Minimum 86.16 mph in the unboosted 5-10 second straight tuck test','All four expert runs completed all gates and 18 landings each','100 ms simulated flat takeoff. Separate airborne retouch added a grab at all three phone sizes.','Topmost overlay across 22 view checks per target plus nine alternate desktop checks','Jump preparation on all nine contacts before release. Three linked tricks and independent two-finger steering.']+(['Published '+read('proof/deploy.json')['deploy_id']] if published else []),
 errors=[],corrective_actions=[],
 next_authorized_action='Retain previous build and await operator feedback.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.2.6',checks=['Static release checks and browser tests only','No artistic or sustained final-build FPS certification'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(label,impl,proof,pending=''):
 rows.append(dict(RequirementId='MF20.%02d'%(len(rows)+1),Section='Speed and touch',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable=''))
row('At least 85 mph after accelerating in a straight tuck, all paces','lab/src/state.js lab/src/competition.js lab/src/main.js src/physics.mjs','proof/physics.json proof/live-race.jpg')
row('Preserve ghost playback and qualify faster expert runs','lab/src/ghost.js lab/src/showcase.js src/expert.mjs','proof/physics.json proof/expert.json proof/after.json')
row('Safe area visibility and retouch during flight','src/watermark.css lab/src/swipe.js src/phone.mjs','proof/app-phone.json proof/live-phone.json proof/live-phone-844.jpg')
row('BARROS Spatial mark above all in-game views, including clean replay','lab/src/index.html src/watermark.css src/check.mjs src/views.mjs','proof/web.json proof/app.json proof/app-views.json proof/app-clean.jpg proof/app-courses.jpg')
row('Start one jump anywhere on press and link short slides','lab/src/swipe.js lab/src/index.html src/ride.css src/pad.mjs','proof/app-pad.json proof/web-pad.json proof/app-chain.jpg')
if published:row('Netlify release','web/index.html src/publish.sh','proof/deploy.json proof/live.json proof/live-pad.json')
row('Desktop installation','src/desktop.sh web/index.html','proof/app.json')
paths=set(p for r in rows for p in r['EvidencePath']+r['ImplementationLocation'])
paths.update(['README.md'])
for folder in ['src','assets','art','proof','web','lab/src','archive']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · ALPINE Speed, watermark and trick control',continues='MF-ALP-019',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
