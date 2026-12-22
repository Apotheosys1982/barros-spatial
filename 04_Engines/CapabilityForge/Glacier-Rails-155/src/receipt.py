import datetime, hashlib,json
from pathlib import Path as P
def read(p): return json.loads(P(p).read_text())
def write(p,v): P(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
root=P('../../..').resolve()
base=P.cwd().relative_to(root).as_posix()+'/'
deploy=read('proof/deploy.json')
js=next(P('web').glob('alpine-*.js'))
assert js.name in P('local/live.html').read_text()
assert deploy['site_name']=='alpine-supernova'
rail=read('proof/rail-tests.json')
assert all(rail['wins'][r]>0 and len(set(rail['sides'][r]))==2 for r in ['male','female'])
assert len(read('proof/regression.json')['films'])==6
for mode in ['web','live']:
 assert read('proof/'+mode+'-films.json')[2]['grind'] in [-1,1]
 assert not read('proof/'+mode+'-touch.json')['errors']
sw=read('proof/switch-test.json')
assert sw['0']['x']!=sw['1']['x']
def first(f):return [x['first'] for x in read('proof/start-'+f+'.json')]
data=dict(schema_version=1,timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),work_order_id='ALPINE-RAILS-155',operation='ALPINE 1.5.5 · Expert grabs, fresh duels, Glacier Divide rails and menu preparation',
 method='120 Hz deterministic replay and paired simulations, offline and production browser checks. First animation callback after a menu click, one sample per mode after 2.25 seconds of menu time.',
 input_references=['00_MissionControl/Approvals/ALPINE-Netlify-standing.md',base+'README.md',base+'../Continuous-Air-154/proof/BLACKBOX.json'],
 artifacts=[base+p for p in ['web/index.html',str(js),'proof/deploy.json','proof/rail-tests.json','proof/start-before.json','proof/start-final.json','proof/regression.json','proof/live-rails.jpg','proof/live-films.json','proof/live-touch.json','proof/switch-test.json']],
 observed_results=[deploy['deploy_url'],f"{len(rail['runs'])} duels, Crown outcomes {rail['wins']}, {rail['checks']} grinding ticks without speed loss.",f"Time Attack, Versus, Expert duel callback milliseconds {first('before')} to {first('final')}.", 'Live touch and duel checks passed. The offline Mac app was left unchanged.'],
 errors=['1.5.4 expert recordings only used toe grabs. The fork applied 0.997 speed per contact tick.', 'First candidate assigned fixed sides. An early variable planner still sent both riders left. Initial menu preparation missed the Versus start.', 'One later Expert duel interval was 54 ms in the final opening test.'],
 corrective_actions=['Reuse original hand targets, allow each racer to choose independently, evaluate proximity before committing to a rail and preserve unbraked momentum.', 'Prepare one selected course, audio and race data before the tap.'],
 next_authorized_action='Collect iPhone feedback on frame pacing, camera and board contact.',
 execution_environment='Mac Chrome, 844 × 390 emulation, Node simulations, existing Netlify production site',verification_status='passed')
assert all((root/p).is_file() for p in data['artifacts'])
write('proof/event.json',data)
write('proof/BLACKBOX.json',{**data,'sha256':hashlib.sha256(js.read_bytes()).hexdigest(),'physical_iPhone':'unverified','operator_acceptance':'pending','operator_direction':['Show both heel hands on expert runs','Make both glacier rails grindable without a collision speed loss','Avoid scripted duels','Use menu time to prepare the likely selection']})
