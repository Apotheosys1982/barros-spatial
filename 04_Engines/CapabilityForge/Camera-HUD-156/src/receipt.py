from pathlib import Path as P
import datetime,json,hashlib
def load(p):return json.loads(P(p).read_text())
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
def write(p,d):P(p).write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
base='04_Engines/CapabilityForge/Camera-HUD-156/'
d=load('proof/deploy.json')
js=next(P('web').glob('alpine-*.js'))
assert d['site_name']=='alpine-supernova' and js.name in P('local/live.html').read_text()
for prefix in ['','live-']:
 h=load('proof/'+prefix+'hud.json')
 assert len(h['angles'])==12 and not h['errors'] and h['pop']['y']<42
assert len(load('proof/regression.json')['films'])==6
assert not load('proof/live-touch.json')['errors']
assert len(load('proof/rail-tests.json')['runs'])==52
e=dict(schema_version=1,timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),work_order_id='ALPINE-HUD-156',operation='ALPINE 1.5.6 · Perfect pop and choice of twelve views',
 input_references=[base+'README.md','00_MissionControl/Approvals/ALPINE-Netlify-standing.md'],
 artifacts=[base+'proof/'+name+'.json' for name in ['deploy','hud','live-hud','switch-test','regression','live-touch','rail-tests']],
 method='Trigger Perfect pop at the first ramp, inspect bounds, freeze the clock, choose each view, check multiple modes, run controls and compare remote ZIP digest.',
 execution_environment='Node and Chrome with touch emulation on macOS. Local files and live Netlify.',
 observed_results=[d['deploy_url'],'Perfect pop top 12 CSS px at 844 by 390. No physics ticks during the four viewport checks. Twelve views exercised during Time Attack and both films. Aerial selected during player Versus, free, freestyle and autopilot.','Public main and v1.5.6 match 3b6446efc09fd420900a86a8ceb0b1c03ae40b57. Downloaded ZIP SHA-256 matched local archive.'],
 errors=['The old HUD placed pop timing under the steering thumb.','Public game had stayed on 1.4.0. GitHub accepted the new runtime but warned about its size.'],
 corrective_actions=['Moved pop cue above controls and added a paused camera selector. Published tested runtime, release checksums and guide.'],
 verification_status='passed',next_authorized_action='Collect physical iPhone feedback.')
write('proof/event.json',e)
write('proof/BLACKBOX.json',{**e,'physical_iPhone':'unverified','operator_acceptance':'pending','bundle_sha256':sha(js),'zip_sha256':sha('local/ALPINE-Supernova-1.5.6.zip')})
