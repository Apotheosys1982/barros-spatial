"""Run after reviewing new evidence. Writes application-independent operation records."""
import json,hashlib
from pathlib import Path as P
root=P('../../..').resolve()
base=P.cwd().relative_to(root).as_posix()+'/'
ei=P('../../CapabilityForge/EI')
def load(p):return json.loads(P(p).read_text())
def save(p,data):P(p).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
def sha(path):return hashlib.sha256(P(path).read_bytes()).hexdigest()
local='BlenderForge 4.5.18 LTS · isolated offline profile'
credit=load('proof/cost.json')['credits']
records={}
def op(key,installed,access,verified,gap,proof,cost='Local execution'):
 records[key]=dict(availability=installed,access=access,observed=verified,limits=gap,cost=cost,evidence={base+p:sha(p) for p in proof.split()})
op('Tripo Studio preset discovery','Studio MCP OAuth','tripo_list_motion_presets · python3 src/presets.py','106 distinct presets, 101 bipeds, paged retrieval','Refresh IDs before choosing a production clip','proof/presets.json proof/tripo.json','Read only')
op('Tripo rigging and animation','Studio MCP OAuth','tripo_rig_model','Schema offers 8 topologies and 6 rig conventions including Mixamo','No paid execution or quality verification','proof/tripo.json proof/cost.json',credit['rigging/animation'])
op('Tripo text-to-motion','Studio MCP OAuth','tripo_text_to_motion','Schema accepts 1–5 segments, 1–10 seconds each','Motion creation untested','proof/tripo.json proof/cost.json',credit['motion generation'])
op('Tripo retargeting','Studio MCP OAuth','tripo_retarget_model','Schema accepts preset and user-generated motion IDs on a rigged model','Application untested','proof/tripo.json proof/cost.json',credit['motion retarget'])
op('Tripo animated export','Studio MCP OAuth','tripo_export_model','Schema offers baked GLB, FBX and USDZ','Account quota and export untested','proof/tripo.json proof/cost.json',credit['own export'])
op('Blender Rigify automatic skinning',local,'./blender control','Generated human rig, 706 bones, 160 deform, automatic weights on all 362 fixture vertices','Test volume only. Human deformation and manual weight painting unqualified','proof/rigify.json assets/Control.blend')
op('Blender animation and simulation',local,'./blender native','Shape keys, vertex group weight, Geometry Nodes offset, two NLA strips, motion paths, gravity cloth','Small test scenes only. Layer blending and cloth fit untested','proof/native.json')
op('Quaternius Universal Animation Library 1 and 2','CC0 Standard archives locally pinned','python3 src/restore.py and ./blender retarget','Both GLBs imported. 85 distinct clip names including shared A_TPose','Root-motion editions catalogued separately. FBX playback untested','proof/libraries.json sources.sha256 proof/retarget.json assets/Sources/Q1.zip assets/Sources/Q2.zip')
op('Rokoko offline retargeting','1.4.4 in isolated BlenderForge profile','./blender retarget · bpy.ops.rsl.retarget_animation','Walk_Loop baked on separate mannequin via 52 mapped bones','Shared naming convention. Login, live streaming and unrelated rigs unqualified','assets/Sources/rokoko.zip proof/retarget.json assets/Retarget.blend')
op('Baked GLB animation playback','BlenderForge + Three.js r187','node src/check.mjs and assets/Walk.html','33 sampled poses, 65 bones, 2 skinned meshes, 195 tracks','Floor crosses y=0 by 1.34 cm. No production integration or sign-off','proof/playback.json assets/Walk.glb assets/Walk.html proof/preview.txt')
save(ei/'animation-inventory.json',dict(asOf='2026-12-20',workspace=base,operations=records))
p=ei/'registry.json'
registry=load(p)
for name,src,v,terms,role in [
 ('Tripo Studio MCP','https://www.tripo3d.ai/product-doc/studio/mcp/mcp-guide','skill 0.1.16','Studio entitlement','OAuth catalog and presets only'),
 ('Blender Rigify','https://docs.blender.org/manual/en/4.5/addons/rigging/rigify/','4.5.18 LTS bundle','Blender GPL','Human rig generation and automated weight fixture'),
 ('Rokoko','https://github.com/Rokoko/rokoko-studio-live-blender','1.4.4','LGPL-3.0','Offline retarget on related rigs'),
 *[('Quaternius UAL '+i,'https://quaternius.itch.io/universal-animation-library'+suffix,'Standard '+i,'CC0-1.0','Animation GLB import') for i,suffix in [('1',''),('2','-2')]]]:
 registry[name]=dict(system='MotionForge',source=src,version=v,license=terms,role=role,stage='isolated test',evidence='animation-inventory.json',production=False)
save(p,registry)
p=root/'03_Registries/capabilities.json'
data=load(p)
for key,engine,entry,proof,what in [
 ('tripo.preset-discovery','MeshForge','src/presets.py','proof/presets.json','Authenticated paginated motion catalog. No billable task tested.'),
 ('blenderforge.rigify-fixture','BlenderForge','src/control.py','proof/rigify.json','Human control rig generation and automatic weighting on a test volume.'),
 ('blenderforge.native-animation-probes','BlenderForge','src/native.py','proof/native.json','Shape keys, weights, NLA, motion paths, Geometry Nodes and free cloth fixtures.'),
 ('motionforge.rokoko-walk','MotionForge','src/retarget.py','src/check.mjs','Quaternius walk to second compatible mannequin, GLB bake and independent sampled playback.')]:
 data['capabilities'][key]=dict(engine=engine,version='1.0.0',entry=base+entry,contract=base+'README.md',verification=base+proof,receipt='09_Verification/receipts/EI-MOTION-001.json',verified_scope=what)
save(p,data)
