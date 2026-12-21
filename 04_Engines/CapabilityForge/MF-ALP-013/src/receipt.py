from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
order='MF-ALP-013'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon 8 GiB, BlenderForge, Three, headless Chrome, 960 by 720 benchmark'
a,b=[read('proof/bench-'+n+'-900.json')['data'] for n in ('frozen','female')]
v=read('proof/versus-120.json')
assert a['counter']['male']==a['frames'] and b['counter']['female']==b['frames'] and v['both']>0
assert a['duration']>=900 and b['duration']>=900
assert all(read('proof/'+name+'.json')['touchLanded'] for name in ['app','local','live'])
assert len(read('proof/simulation.json')['results'])==24
assert len(read('proof/browser.json'))==10
assert all(read('proof/'+n+'-media.json')['streams'] for n in ['Flips','Versus'])
def report(r):
 return ' | '.join([f"{r['fps']:.2f}",' / '.join(f'{x:.1f}' for x in r['ms']),str(r['frames']),str(round(r['load'])),str(round(r['mem']/1e6))])
P('Performance.md').write_text(f"""# ALPINE · Mac test results

| Chrome at 960 × 720 | FPS | p50 / p95 / p99 ms | Frames | Init ms | Sampled JS heap MB |
|---|---:|---|---:|---:|---:|
| Frozen 012 male, 900 s | {report(a)} |
| Dual athlete staging female, 900 s | {report(b)} |
| Released Versus replay, 120 s | {report(dict(fps=v['hz'],ms=v['p50p95p99'],frames=v['frames'],load=v['load'],mem=v['jsHeap']))} |

The first pair used the same original 3,932-tick Switchback Ridge replay, no rival and the chase camera. The female test ran on the isolated dual-only snapshot before the longer-course update. The final test ran the new 705 m Switchback demo with boosts, flips and the computer racer. Player, rival and ghost were present together on {v['both']} frames. Peak submitted calls reached {v['peakCalls']}. A visible flag counts an enabled draw, even when the rider leaves the camera frustum.

The 60 FPS target remains open for sustained final-build play. All figures measure animation-frame callbacks in isolated browser contexts on this Mac. They do not establish GPU presentation rate, network load times or phone performance. Init time starts after script evaluation. Sampled JS heap excludes GPU and native memory. Both athletes preload for menu, race and replay switching. The downloadable web folder is 105,788,441 bytes before transfer compression.

Other development, QA and video export tasks ran on this machine during sampling, including the short Versus test during the second long sample. These are observations under load. Do not infer the relative cost of each rider from a small difference in rates. See proof/bench-frozen-900.json and proof/bench-female-900.json for power and thermal snapshots. The new rig has 147,855 triangles, 25 joints and a 10,679,604 byte runtime GLB.
""")
reportData={'id':order,'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'deployment':read('proof/deploy.json'),'preservation':read('proof/preservation.json'),'creditLedger':read('proof/credits.json'),'athlete':read('proof/boot-lock.json'),'performance':{'frozen':a,'singleFemale':b,'versus':v},'decision':'Published on explicit user instruction. Artistic review remains open.'}
save('BLACKBOX.json',reportData)
entry=dict(schema_version=1,timestamp=reportData['time'],work_order_id=order,
 operation='ALPINE Supernova dual athlete and competitive racing update',
 method='Independent art review, Tripo H3.5, Blender assembly, board registration, fixed-step tests, desktop and live Chrome verification',
 input_references=[base+'art/Turnaround.png',base+'art/Equipment.png',base+'authority.lock.json'],
 artifacts=[base+x for x in ['BLACKBOX.json','README.md','Consistency.md','Performance.md','assets/SupernovaFemale001.blend','assets/SupernovaFemale001.glb','web/index.html','proof/live.json','proof/Race.json','proof/ALPINE-Versus.mp4','proof/ALPINE-Flips.mp4']],
 observed_results=['24 race combinations and 12 standalone flip controls tested','300 frames each of boot registration in runtime and exported animation','Two-minute three-rider replay %.2f FPS'%v['hz'],'Published '+reportData['deployment']['deploy_id']],
 errors=['Initial toe overhang and trouser intersection','UV seam split and simulated opponent using a posed skeleton as rest','Original desktop app had Finder metadata on its wrapper'],
 corrective_actions=['Registered soles and fitted highbacks','Welded seam positions and bound both clones before preview','Preserved the original bundle and signed a clean staged copy'],
 next_authorized_action='Retain published build and pending operator artistic review. No automatic credit spend.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.1.0',checks=['Static release checks and browser tests only','No artistic or sustained final-build FPS certification'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(label,impl,proof,pending=''):
 rows.append(dict(RequirementId='MF13.%02d'%(len(rows)+1),Section='Dual Athlete',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable=''))
row('New female art and kit, identity lock and credit ledger','art/spec.md src/master.py','art/Turnaround.png art/Equipment.png authority.lock.json proof/identity.sha proof/credits.json proof/mannequin.json')
row('Editable rig, moving hair and centered feet','lab/src/female.js lab/src/plume.js src/fitting.py src/export.py','proof/boot-lock.json proof/Feet.jpg proof/soles.json assets/SupernovaFemale001.blend assets/SupernovaFemale001.glb Inspection.html')
row('Rider selection, four courses and replay','lab/src/casting.js lab/src/cinema.js','proof/browser.json proof/live.json proof/Race.json proof/Comparison.jpg')
row('Faster settings, boosts and longer trails','lab/src/state.js lab/src/competition.js lab/src/route.js','proof/rules.json proof/simulation.json')
row('Full-board snow contact','lab/src/snow.js lab/src/ground.glsl','proof/track-seeks.json proof/trail-400.jpg')
row('Versus with other rider and ghost','lab/src/ghost.js lab/src/pacer.js','proof/Vs-male.jpg proof/Vs-female.jpg proof/versus-120.json')
row('Both flips with both grabs, demonstrations','lab/src/rotation.js src/movie.mjs','proof/ALPINE-Versus.mp4 proof/ALPINE-Flips.mp4 proof/rules.json')
row('Benchmark against male baseline and report observed performance','src/bench.mjs src/match-bench.mjs','Performance.md proof/bench-frozen-900.json proof/bench-female-900.json')
row('Archive 012, verify offline and publish update','src/verify.py src/release.mjs web/index.html','proof/preservation.json proof/app.json proof/live.json proof/deploy.json')
row('Update MotionForge and registry, record verification','src/registry.py ../../../.agents/skills/barros-v1-motion/SKILL.md','BLACKBOX.json ../../../'+ref+' proof/registration.json')
row('Artistic review by John','Consistency.md','art/qa.md proof/Film.jpg','Operator aesthetic decision remains open. Publication was separately authorized.')
paths=set(p for r in rows for p in r['EvidencePath']+r['ImplementationLocation'])
paths.update(['README.md','authority.json'])
for folder in ['src','assets','art','proof','web','lab/src','archive']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · ALPINE Dual Athlete',continues='MF-ALP-012 and EI-MOTION-001',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
