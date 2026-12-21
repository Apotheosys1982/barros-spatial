"""Add scoped, private proof pointers. Never change global release state."""
from pathlib import Path
import json
here=Path.cwd()
root=here.parents[2]
rel=here.relative_to(root).as_posix()
assert rel=='04_Engines/CapabilityForge/MF-ALP-002'
assert (here/'proof/reopen.json').is_file() and (here/'proof/credits.json').is_file()
def read(p):return json.loads(p.read_text())
def write(p,q):
 data=json.dumps(q,ensure_ascii=False,indent=2)+'\n'
 if p.exists() and read(p)==q:return
 p.write_text(data)
entries={}
for name,engine,entry,test,receipt,label in [
 ('meshforge.tripo.components','MeshForge','src/jobs.py','src/acquisition.py','proof/credits.json','H3.5 multi-view and seven isolated garment and equipment reconstructions. This specific paid order only.'),
 ('blenderforge.athlete.assembly','BlenderForge','src/assemble.py','src/reopen.py','proof/reopen.json','Editable Supernova fit, packed source maps and 481 frames. Retopology and artistic review remain open.'),
 ('capabilityforge.athlete.comparison','CapabilityForge','lab/ALPINE.html','lab/tools/compare.mjs','lab/proof/comparison.json','Four offline controls under the same state, pose, camera and light. No production promotion.')]:
 entries[name]=dict(engine=engine,version='0.2.0',contract=rel+'/knowledge/contract.md',entry=rel+'/'+entry,verification=rel+'/'+test,receipt=rel+'/'+receipt,verified_scope=label)
for fn in ['skills','capabilities']:
 file=root/'03_Registries'/(fn+'.json')
 before=read(file)
 data=read(file)
 if fn=='capabilities':
  for name,value in entries.items():
   assert name not in data[fn] or data[fn][name]==value
   data[fn][name]=value
 else:
  item=dict(name='meshforge-athlete',version='0.2.0',path='.agents/skills/meshforge-athlete/SKILL.md',authored=True,registered='repository-native',discoverable=False,invoked=False,evidence=rel+'/proof/skill.txt')
  if item not in data[fn]:
   assert all(r['name']!=item['name'] for r in data[fn])
   data[fn].append(item)
 if data!=before:
  save=here/'local'/(fn+'-before.json')
  if not save.exists():save.write_bytes(file.read_bytes())
  write(file,data)
for folder in [here.parent,here.parent/'MeshForge',here.parent/'BlenderForge',root/'08_EngineeringKnowledge']:
 import os
 f=folder/'MF-ALP-002.md'
 link=os.path.relpath(here,folder)
 text=f"""# Supernova component study • MF-ALP-002

[Production contract]({link}/knowledge/contract.md) · [Replay]({link}/README.md) · [Art and limitations]({link}/ART.md) · [Scope]({link}/scope.json)

Use the repository meshforge-athlete skill for subsequent scoped fits. Studio generation and timed exports, component skinning with a shared 24-bone rig and matching offline comparison views were demonstrated for this athlete. A reusable general body fit, universal performance and artistic approval remain open. Preserve the previous trial and do not automatically spend credits.
"""
 assert not f.exists() or f.read_text()==text
 f.write_text(text)
for v in entries.values():
 for k in ('entry','contract','verification','receipt'):assert (root/v[k]).is_file()
write(here/'proof/registration.json',dict(entries=entries,skill=item))
