from pathlib import Path as P
from hashlib import sha256
import json
def load(path):return json.loads(P(path).read_text())
def write(path,obj):P(path).write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
def digest(path):return sha256(P(path).read_bytes()).hexdigest()
web=P('../../../10_Releases/Whiteout-Netlify-v1')
j=load('scope.json')
app=digest('WHITEOUT.html')
data=load('proof/frames.json')
assert data['sha256']==app and len(data['tests'])==2
loop=load('proof/loop.json')
assert loop['final']['mode']==load('proof/phone/mission.json')['final']['mode']=='win'
assert int(load('proof/film.json')['streams'][0]['nb_frames'])==loop['frames']
assert app in P('proof/clean.log').read_text() and 'Mission completed offline' in P('proof/clean.log').read_text()
gesture=load('proof/live/gestures.json')
assert gesture['screen']['visible']==['aim'] and gesture['tap']['grenades']==gesture['tap']['shots']==1
assert P('proof/live.log').read_text().strip().endswith('pass')
assert P('WHITEOUT.html').read_bytes().split(b'</head>')[1]==(web/'public/index.html').read_bytes().split(b'</head>')[1]
groups={
 'preservation releaseCheckpoint':'proof/preservation.log',
 'design provenance':'art.json frost/art.json frost/qa.md README.md',
 'architecture architectureDocs':'README.md plan.json',
 'terrain forest instancing':'valley.js fir.js proof/start.jpg',
 'narrative interaction interior':'station.js weather.js proof/threshold.jpg proof/east.jpg',
 'materials multiscale PBR':'surface.js material.md proof/threshold.jpg',
 'equipment camera':'frost/view.js motion.js proof/focus.jpg proof/transition.jpg',
 'movement jump collision navigation checkpoints puzzles':'proof/challenge.json proof/loop.json proof/input.json',
 'robotics arcade objectives fullLoop':'game.js instruments.js proof/loop.json',
 'pause restart difficulty desktop':'proof/input.json',
 'audio feedback':'sound.js proof/cues.json proof/pulse.jpg',
 'HDR framePacing 720p 1080p':'lib/hdr.js proof/frames.json proof/pressure.log',
 'nativeGI':'native.mjs lib/bake.cpp assets/field.json proof/clean.log',
 'reflections':'render.js proof/threshold.jpg',
 'gaussian':'weather.js valley.js README.md',
 'visibility prediction':'game.js fir.js proof/loop.json',
 'temporal regression operator':'proof/live-review.md WHITEOUT.mp4 proof/live/game.jpg',
 'mobile landscape gestures':'mobile.js proof/live/gestures.json proof/live-standalone.log proof/standalone.jpg',
 'mobileRoute':'proof/phone/mission.json',
 'grenade':'nova.js proof/live/gestures.json proof/live/nova.jpg',
 'compact offline':'WHITEOUT.html proof/clean.log',
 'capture':'WHITEOUT.mp4 proof/film.json',
 'source cleanRoom':'WHITEOUT-source.zip proof/clean.log',
 'report':'AFTER-ACTION.md',
 'receipt':'BLACKBOX.json',
 'capability':'capability.json README.md',
 'netlify':'proof/hosting.json proof/live/gestures.json'}
evidence={k:v.split() for g,v in groups.items() for k in g.split()}
assert set(evidence)==set(j['inventory'])
openitems={'operator':'User artistic review pending.','mobile':'A physical phone is needed to verify its OS, input and frame pacing.','temporal':'Fine branches and the two-pose handoff still need a human motion review.'}
for t in data['tests']:
 if t['fps']<60:openitems[str(t['h'])+'p']='Observed '+str(t['fps'])+' FPS over 20 seconds. Sustained 60 FPS remains unproven.'
for r in j['requirements']:
 k=r['RequirementId']
 r.update(ImplementationStatus='Implemented' if k!='operator' else 'Pending',VerificationStatus='Verified' if k not in openitems else 'Open',OutstandingWork=openitems.get(k,''),EvidencePath=evidence[k])
write('proof/hosting.json',dict(url=gesture['url'],deploy=load(web/'deploy.json')['deploy_id'],files={x.name:digest(x) for x in (web/'public').iterdir()},publishedBytes=sum(x.stat().st_size for x in (web/'public').iterdir())))
files={f for v in evidence.values() for f in v if f!='BLACKBOX.json'}|{'build.mjs','run.mjs','phone.mjs','index.html','assets/fir.webp','frost/hip.webp','frost/focus.webp','proof/phone/gestures.json','proof/cover.jpg'}
receipt=dict(work_order_id='RF-GAME-014',production='WHITEOUT',operation='Phone and desktop web publication. Private source and local evidence retained.',deployment=load('proof/hosting.json'),htmlBytes=P('WHITEOUT.html').stat().st_size,route=loop['final'],mobileRoute=load('proof/phone/mission.json'),performance=[{k:v for k,v in x.items() if k not in ['raw','state']} for x in data['tests']],limitations=openitems,hashes={f:digest(f) for f in sorted(files)})
write('BLACKBOX.json',receipt)
write('../../../09_Verification/receipts/RF-GAME-014.json',receipt)
j['pinned']={**receipt['hashes'],'BLACKBOX.json':digest('BLACKBOX.json')}
write('scope.json',j)
p='../../../03_Registries/capabilities.json'
db=load(p)
db['capabilities']['renderforge.whiteout.interactive']={'engine':'RenderForge','version':'1.0.0','contract':'04_Engines/RenderForge/Whiteout/capability.json','entry':'04_Engines/RenderForge/Whiteout/game.js','verified_scope':'Single alpine mission, desktop Chrome and emulated landscape touch. Physical phone unqualified.','receipt':'09_Verification/receipts/RF-GAME-014.json'}
write(p,db)
