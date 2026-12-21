import json,shutil
from pathlib import Path
from hashlib import sha256
base='04_Engines/RenderForge/Ascendant/'
root=Path('../../..')
reg=root/'03_Registries'
def write(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def load(f):return json.loads(f.read_text())
caps=load(reg/'capabilities.json')
eng=load(reg/'engines.json')
doc='08_EngineeringKnowledge/SurfaceInk.md'
receipt='09_Verification/receipts/RF-SURFACE-008.json'
items={
'art.surface-ink-v1':('RenderForge','surfaceink','Operator shortcut compiles the Ascendant material recipes and concept locks into YAML 1.2.'),
'image.surface-driven':('ImageForge','surface/maps/metal.txt','Original perpendicular material masters and checked channel contact sheets. Image generation is an authoring dependency only.'),
'material.reference-compilation':('MaterialForge','surface.js','16 authored finish recipes compiled in offline Chrome from four masters.'),
'asset.spatial-hybrids':('AssetForge','summit.js','Reference-locked studio models integrated with RenderForge in physical units.'),
'verification.concept-to-runtime':('CapabilityForge','blackbox8.js','Offline material bindings, rendered camera pairs, local interaction tests and independent review. No automated artistic approval.')}
eng['engines'].setdefault('ImageForge',dict(status='research',mission='Original visual source and surface production',contract=doc,qualified_capabilities=[]))
for id,(e,f,description) in items.items():
 caps['capabilities'][id]=dict(engine=e,version='1.0.0',contract=doc,entry=base+f,verified_scope=description,receipt=receipt,dependency_graph='03_Registries/art-dependencies.json')
 engine=eng['engines'][e]
 if id not in engine['qualified_capabilities']:engine['qualified_capabilities'].append(id)
 if e=='MaterialForge':engine.update(status='qualified_substrate',contract=doc)
deps=load(reg/'art-dependencies.json')
deps['requires'].update({'art.surface-ink-v1':['operator-intent','project-style','reference-lock','image.surface-driven'],'image.surface-driven':['brief','concept'],'material.reference-compilation':['image.surface-driven','model'],'asset.spatial-hybrids':['material.reference-compilation','reference-lock','standalone'],'verification.concept-to-runtime':['asset.spatial-hybrids','local-staging','playable-verification']})
skills=load(reg/'skills.json')
skills['skills']=[s for s in skills['skills'] if s['name']!='surface-ink']+[dict(name='surface-ink',version='1.0.0',path='.agents/skills/surface-ink/SKILL.md',authored=True,registered='repository-native',discoverable=False,invoked=False,evidence=receipt)]
for name,obj in [('skills',skills),('capabilities',caps),('engines',eng),('art-dependencies',deps)]:
 write(reg/(name+'.json'),obj)
project=load(reg/'projects.json')
for obj in project['projects']:
 if obj['id']=='RF-AETHER-001':obj.update(contract=base+'README.md',checkpoint=receipt)
write(reg/'projects.json',project)
write(Path('surface/registry.json'),{k:caps['capabilities'][k] for k in items})
sources=['04_Engines/LightForge/ink/authority/'+k for k in ['macro.txt','production.yaml','manifest.json']]+['07_AssetLibrary/Mishellxy/v0.1.0/asset.json','07_AssetLibrary/Mishellxy/v0.1.0/Original-Ink.jpg','04_Engines/ScultaForge/qualification.json','04_Engines/RenderForge/Zenith/Aether.html','04_Engines/RenderForge/Meridian/Aether.html','09_Verification/receipts/FG-FIDELITY-004.json']
write(Path('surface/lineage.json'),{n:sha256((root/n).read_bytes()).hexdigest() if (root/n).is_file() else 'unavailable' for n in sources})
