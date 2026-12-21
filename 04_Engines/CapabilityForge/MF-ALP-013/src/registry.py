from pathlib import Path as P
import json
root=P('../../..')
reg=root/'03_Registries'
base='04_Engines/CapabilityForge/MF-ALP-013/'
ref='09_Verification/receipts/MF-ALP-013.json'
def write(path,obj):path.write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
p=reg/'capabilities.json'
d=json.loads(p.read_text())
for key,engine,entry,test,scope in [
 ('motionforge.dual-athlete','MotionForge','female.js','fit-test','SupernovaFemale001 shared targets, independent rigid boots, 25 bones, ride and export drift measurements'),
 ('motionforge.combined-flips','MotionForge','rotation.js','rules','Two riders, both flip directions and either grab on a common board pivot'),
 ('replayforge.versus','ReplayForge','ghost.js','sim','Pace-specific personal best, deterministic alternate athlete and version 2 replay import'),
 ('renderforge.board-trace','RenderForge','snow.js','tracks-check','Player and rival board sweep, pitch-aware contact, separate fields and seek tests')]:
 d['capabilities'][key]=dict(engine=engine,version='1.0.0',contract=base+'README.md',entry=base+'lab/src/'+entry,verification=base+'src/'+test+'.mjs',receipt=ref,verified_scope=scope)
write(p,d)
p=reg/'projects.json'
d=json.loads(p.read_text())
if not any(v['id']=='MF-ALP-013' for v in d['projects']):
 d['projects'].append(dict(id='MF-ALP-013',name='ALPINE · Dual Athlete 1.1',engine='RenderForge',contract=base+'README.md',status='Published by operator request. Artistic review open.',checkpoint=ref))
write(p,d)
p=reg/'skills.json'
d=json.loads(p.read_text())
for item in d['skills']:
 if item['name']=='barros-v1-motion':
  item.update(version='1.1.0',evidence=ref)
write(p,d)
data=json.loads((reg/'capabilities.json').read_text())['capabilities']
current={k:v for k,v in data.items() if v.get('receipt')==ref}
assert len(current)==4
for v in current.values():
 for key in ['contract','entry','verification']:assert (root/v[key]).is_file()
write(P('proof/registration.json'),current)
