from pathlib import Path as P
import sys,json,hashlib,datetime,subprocess
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def read(path):return json.loads(P(path).read_text())
def proof(name):return read('proof/'+name+'.json')
def digest(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
scope=read('scope.json')
order='ALPINE-AVALANCHE-CROWN-001'
assert scope['order']==order
ref='09_Verification/receipts/'+order+'.json'
published=proof('deploy')
assert published['site_name']=='alpine-supernova'
files=proof('site-integrity')
assert len(files)==13 and all(i['match'] for i in files.values())
app=P.home()/'Desktop/ALPINE Avalanche Crown.app'
subprocess.run(['codesign','--verify','--strict',str(app)],check=True)
for name,v in files.items():
 assert digest('web/'+name)==digest(app/'Contents/Resources'/name)==v['sha256'],name
for m in ['web','app','live']:
 d=proof(m+'-smoke')
 assert d['pauseResume'] and d['tuck'] and not d['errors'] and len(d['test'])==22
lengths=proof('lengths')
assert len(set(v['metres'] for v in lengths['comparison']))==6 and lengths['actual']>=1.6
e=proof('envelope')
assert [len(e[k]) for k in ['crossings','cliff','campaign','ghost','coast']]==[54,216,36,12,30]
assert all(4<=j['land']['seconds']<=7 and j['land']['s']<3960 for j in e['cliff'])
assert len(proof('trials')['trials'])==54
d=proof('regression')
assert d['directJump'] and len(d['films'])==6 and len(d['legacy'])==len(d['finish'])==4
movies='Avalanche-Crown Crown-Drop Carve-female Carve-male Finish-Comparison'.split()
for item in movies:
 v,a=proof(item+'-streams')['streams']
 assert v['codec_name']=='h264' and a['codec_name']=='aac' and float(v['duration'])>10
assert proof(movies[0])['duel']>0
s=proof('sustained')
f=s['frames']
assert s['elapsed']>=900 and len(s['runs'])>=6
mem=proof('resident')
def stats(x):return f"{x['fps']:.3f} FPS, p50 {x['p50']:.2f} ms, p95 {x['p95']:.2f} ms, p99 {x['p99']:.2f} ms, maximum {x['worst']:.2f} ms"
rows='\n'.join(f"| {k} | {v['seconds']:.1f} | {v['fps']:.2f} | {v['p95']:.2f} | {v['p99']:.2f} |" for k,v in s['bins'].items() if v['frames']>60)
P('proof/Performance.md').write_text(f"""# ALPINE 1.5.0 · Sustained performance

{s['host']}. This run used the packaged game in a fresh headless browser. It alternated one single Expert demonstration with two expert duels. The test measured animation frame callback intervals, including transitions between runs. These measurements do not certify GPU presentation, native display resolution or a physical phone.

**{s['elapsed']:.1f} seconds · {len(s['runs'])} completed descents · {f['frames']:,} intervals**  
{stats(f)}. The nominal target is 60 FPS. Longer intervals occurred.

| Segment | Seconds | Mean FPS | p95 ms | p99 ms |
|---|---:|---:|---:|---:|
{rows}

Segment totals reflect state at sampling time. Flight and carve phases have their own rows. Groups shorter than 61 frames are omitted. The full run includes them.

The peak summed process tree RSS was {max(t['rssKiB'] for t in mem)/1024:.1f} MiB sampled every five seconds from {mem[0]['utc']} through {mem[-1]['utc']}. This includes shared pages and the test runner. It omits the start of the session and may miss short peaks. The largest sampled JS heap was {max(t['heap'] for t in s['samples'])/1048576:.1f} MiB. The uncompressed runtime is {sum(i['bytes'] for i in files.values())/1000000:.2f} MB. Network transfer varies by encoding and cache.

## Host snapshots before and after

```
{s['before'].strip()}

{s['after'].strip()}
```

[Raw timing and system snapshots](sustained.json) · [Process samples](resident.json) · [Offline regressions](regression.json) · [Live Chrome mobile emulation](live-smoke.json)
""")
P('proof/Limitations.md').write_text("""# Qualification boundaries

- Mobile checks used Chromium touch emulation. Physical iOS Safari, safe areas, battery operation and high pixel ratios still need device testing. The offline package opens locally. The public game requires a network for initial loading.
- Both expert inputs are authored runs. The duel is reproducible. It does not dynamically train or select opponents. The videos use real simulation states, offline 30 fps camera samples and an offline audio mix.
- The finish reserves a grounded approach on Crown and rejects fresh jumps in the final 75 m. Its animation is a controlled runout. The clock and ghost stop at the stripe. The side route trades width for two boost opportunities.
- Revised trail lengths use separate time-trial records. Existing browser data stays on its own origin. Four prior replay revisions were checked in Chrome on Switchback.
- The first terrain grid cut across the lip. See [rejected view](rejected-grid.jpg). The current grid follows the cliff. The collision checks sample a finite set of approaches. They cannot exclude every camera or edge case.
- The effect uses world-space snow and passing flecks without persistent lens dirt. Visual acceptance of the run, sky, athletes and spray remains with John Barros.
""")
time=datetime.datetime.now(datetime.timezone.utc).isoformat()
env=s['host']+' and public Netlify game in touch-emulated Chrome'
engine='04_Engines/MotionForge/FinishForge/'
checks=['See proof/Performance.md and proof/Limitations.md for test boundaries','Operator artistic decision pending. Physical iPhone testing outstanding.']
entry=dict(schema_version=1,timestamp=time,work_order_id=order,
 operation='ALPINE 1.5.0 · Avalanche Crown, expert duel and MotionForge finish',
 method='Compare six course definitions. Simulate landings and rider runs. Replay archived runs and instrument storage. Inspect Netlify, desktop and video capture. Measure frame intervals for 15 minutes.',
 input_references=[base+'brief.md','09_Verification/receipts/MF-ALP-023.json'],
 artifacts=[engine+'finish.mjs',engine+'README.md']+[base+x for x in ['README.md','web/index.html','lab/src/crown.js','proof/Trail-Guide.png','proof/Performance.md','proof/Limitations.md','proof/deploy.json','proof/site-integrity.json','proof/sustained.json','proof/lengths.json','proof/trials.json','proof/envelope.json','proof/regression.json','proof/live-smoke.json','proof/app-smoke.json']+['proof/'+x+'.mp4' for x in movies]],
 observed_results=['Six unique lengths. 4000 m, 42 gates and seven sectors on Crown.','216 Crown approaches, 54 trick or straight flights and 36 course runs','Four instrumented finish commits, six duels and four legacy playback tests',stats(f),'Netlify '+published['deploy_id']+' matched 13 runtime files with the desktop app after HTML normalization.'],
 errors=['The initial cliff mesh crossed the drop. Some frame intervals exceeded 16.67 ms.'],
 corrective_actions=['Keep dense snow columns near the landing and align samples at the cliff. Preserve the failed capture and timing tails.'],
 next_authorized_action='Review gameplay, mobile device feedback and operator artistic acceptance.')
assert all((root/i).is_file() for i in entry['artifacts'])
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.5.0',checks=checks)
lab.validate('receipt',receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
if '--record' in sys.argv:
 assert not (root/ref).exists(),'Already recorded'
save('proof/BLACKBOX.json',receipt)
save('proof/event.json',event)
regpath=root/'03_Registries/capabilities.json'
registry=read(regpath)
key='motion.finish-forge'
assert key not in registry['capabilities'] or registry['capabilities'][key]['receipt']==ref
item=dict(engine='MotionForge',version='1.0.0',contract=engine+'README.md',entry=engine+'finish.mjs',verification=base+'src/regression.mjs',receipt=ref,verified_scope='ALPINE 1.5.0 live and recorded crossing, independent rival timing and post-finish carve in Chrome')
registry['capabilities'][key]=item
save('proof/registry-entry.json',{key:item})
def assign(n,source,evidence,pending=''):
 r=scope['requirements'][n-1]
 r.update(ImplementationLocation=source.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',OutstandingWork=pending,EvidencePath=evidence.split())
assign(1,'brief.md src/build.mjs src/desktop.sh src/publish.sh web/index.html lab/src/ghost.js','proof/deploy.json proof/app-smoke.json proof/live-smoke.json proof/site-integrity.json proof/regression.json')
assign(2,'lab/src/crown.js lab/src/route.js src/course-card.mjs','proof/lengths.json proof/Trail-Guide.png proof/Avalanche-Crown.svg')
assign(3,'lab/src/ground.glsl lab/src/forest.js lab/src/state.js lab/src/view.js','proof/envelope.json proof/trials.json proof/live-sheet.jpg')
assign(4,'lab/src/main.js lab/src/lenses.js lab/src/snow.js lab/src/cinema.js','proof/regression.json proof/Finish-Comparison.mp4 proof/BLACKBOX.json')
assign(5,'lab/src/challengers.json lab/src/expert.json lab/src/ghost.js','proof/expert.json proof/regression.json proof/envelope.json')
assign(6,'src/regression.mjs src/envelope.mjs src/crown-test.mjs src/mobile.mjs','proof/regression.json proof/envelope.json proof/trials.json proof/live-smoke.json')
assign(7,'Review.html src/films.sh src/films.mjs',' '.join('proof/'+x+'.mp4' for x in movies),'John Barros retains visual approval of the course, riders and final powder carve.')
assign(8,'src/soak.mjs src/measure.py','proof/sustained.json proof/Performance.md proof/resident.json','60 FPS target remains open. '+stats(f)+'. Physical iPhone performance unverified.')
assign(9,'README.md src/receipt.py src/order.py','proof/BLACKBOX.json proof/registry-entry.json proof/Limitations.md')
paths=set(p for r in scope['requirements'] for p in r['EvidencePath']+r['ImplementationLocation'])
for folder in ['src','proof','web','lab/src']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
scope['pinned']={p:digest(p) for p in sorted(paths)}
print(stats(f),len(paths))
if '--record' in sys.argv:
 assert not any(order==json.loads(l).get('work_order_id') for l in (root/'12_BlackBox/events.jsonl').read_text().splitlines() if l)
 save(root/ref,receipt)
 save(regpath,registry)
 save('scope.json',scope)
 print(lab.record_event(P('proof/event.json')))
