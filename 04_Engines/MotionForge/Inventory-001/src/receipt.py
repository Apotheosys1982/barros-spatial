from pathlib import Path as P
import sys,json,hashlib,datetime
root=P('../../..').resolve()
sys.path.insert(0,str(root))
import lab
base=P.cwd().relative_to(root).as_posix()+'/'
def save(path,data):P(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
order='EI-MOTION-001'
ref='09_Verification/receipts/'+order+'.json'
env='macOS Apple Silicon 8 GiB, Blender 4.5.18 LTS, Three r187, Chrome 159'
entry=dict(schema_version=1,timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),work_order_id=order,
operation='EngineeringIntelligenceForge inventory-first policy and MotionForge backend qualification',
method='Read-only MCP schema and preset queries, Studio header inspection, isolated Blender fixtures, independent GLB playback and frozen hashes',
input_references=[base+'sources.sha256','01_Protocols/capability-acquisition.md'],
artifacts=[base+p for p in ('README.md','assets/Walk.html','assets/Walk.glb','assets/Retarget.blend','assets/Control.blend','proof/registry.log','proof/frozen.json','proof/tripo.json','proof/cost.json','proof/playback.json')]+['04_Engines/CapabilityForge/EI/animation-inventory.json'],
observed_results=['106 Tripo motion presets including 101 biped. No paid task. Costs indicative only.','Rigify control rig and weighted fixture confirmed','Both CC0 Standard libraries imported, 85 distinct names including T-pose','Rokoko 1.4.4 mapped 52 bones between related mannequins. Two skinned meshes sampled.','2532 archive and 8 runtime hashes matched'],
errors=['Offline add-on warns of missing LZ4 and boto3','Initial NLA track clear, action slot and path alias tests failed','Minimum exported mesh height -0.01336 m','Historical MF-ALP-012 publication status prevented recovery'],
corrective_actions=['Used supported offline retarget operators only','Removed tracks individually, assigned NLA slots, resolved test base path','Deferred contact quality to production testing','Read the single old event as observed during recovery. Kept journal and new-write validation intact.'],
next_authorized_action='Reuse scoped evidence. Review new rigs and paid tasks separately. Keep ALPINE frozen.')
receipt=dict(entry,environment=env,status='passed',work_order_revision='1.0.0',checks=['Local operation checks only','No paid Tripo outputs or artistic acceptance inferred','Offline evidence pin and regression tests'])
lab.validate('receipt',receipt)
save(root/ref,receipt)
event=dict(entry,execution_environment=env,verification_status='passed',artifacts=[ref]+entry['artifacts'])
lab.validate('event',event)
save('proof/event.json',event)
rows=[]
def row(request,implementation,evidence):
 rows.append(dict(RequirementId='EI-MOTION.%02d'%(len(rows)+1),Section='Operation qualification',OriginalInstruction=request,AssignedResponsibility='EngineeringIntelligenceForge and MotionForge',ImplementationLocation=implementation.split(),ImplementationStatus='Implemented',VerificationStatus='Verified',EvidencePath=evidence.split(),OutstandingWork='',BlockerWhereApplicable=''))
row('Inspect Tripo operations, available presets and credit information without spending. Identify any limits of pricing evidence.','src/catalog.py src/presets.py src/session.py','proof/tripo.json proof/presets.json proof/cost.json')
row('Enable the bundled Rigify and exercise Blender native operations in isolation','blender src/control.py src/native.py','assets/Control.blend proof/rigify.json proof/native.json')
row('Acquire free Quaternius libraries 1 and 2 and verify import','sources.sha256 src/restore.py src/libraries.py','proof/libraries.json proof/bake.log')
row('Test Rokoko retarget, bake and export on a compatible pair','src/retarget.py src/check.mjs src/build.mjs','proof/retarget.json proof/playback.json proof/preview.txt assets/Walk.html')
row('Register findings and require existing inventory review before development or acquisition','../../CapabilityForge/EI/inventory.py ../../../01_Protocols/capability-acquisition.md ../../../.agents/skills/engineering-intelligence/SKILL.md src/register.py ../README.md','../../CapabilityForge/EI/animation-inventory.json proof/registry.log ../../../'+ref)
row('Keep ALPINE intact','src/frozen.py src/verify.py','proof/frozen.json')
paths=set(p for row in rows for p in row['EvidencePath']+row['ImplementationLocation'])
paths.update(['README.md','../../CapabilityForge/EI/test_inventory.py'])
for folder in ['src','assets','proof']:
 paths.update(str(p) for p in P(folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts and not p.name.startswith(('scope-','.')))
save('scope.json',dict(order=order+' · MotionForge animation inventory',continues='EI-ACQ-001',build='assets/Walk.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:hashlib.sha256(P(p).read_bytes()).hexdigest() for p in sorted(paths)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
