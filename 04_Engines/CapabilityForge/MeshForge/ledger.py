"""Reviewed scope for the local rider experiment. This does not close the parent descent."""
from pathlib import Path
import hashlib,json,sys
rows=[]
def req(id,title,role,source,proof,work='',block=''):
    rows.append(dict(RequirementId='MF.'+id,Section=id.split('.')[0],OriginalInstruction=title,AssignedResponsibility=role,
        ImplementationLocation=source.split(),ImplementationStatus='Partial' if work else 'Implemented',
        VerificationStatus='Pending' if work else 'Verified',EvidencePath=proof.split(),
        OutstandingWork=work,BlockerWhereApplicable=block))
backend='Local inference'
art='Art and character'
qa='BLACKBOX'
mcp='BlenderForge'
play='ALPINE'
gate='Official model requires authorized account access. HTTP 401 GatedRepo.'
hold='The combined study falls short of the turnaround at the helmet, hands and shoulders.'
req('01.01','Inspect storage, Apple Silicon, memory, Python and existing MLX dependencies',backend,'setup.sh','proof/preflight.txt proof/postflight.txt')
req('01.02','Verify repository revisions and record licenses',backend,'setup.sh registry.json','proof/commit.txt licenses/SF3D-LICENSE.md licenses/SF3D-NOTICE.md licenses/TripoSR-LICENSE licenses/BlenderMCP-LICENSE proof/versions.txt')
req('01.03','Install SF3D MLX first in an isolated environment',backend,'setup.sh mlx.in mlx.lock adapt.py','proof/install.log proof/attempt.log proof/versions.txt')
req('01.04','Acquire required SF3D weights',backend,'stage_sf3d.py primary.sh','proof/access.txt proof/weights.log proof/retry.log','Obtain authorized checkpoint and validate the pinned hash.',gate)
req('02.01','Configure conservative MLX memory and masked local input',backend,'sf3d.py primary.sh','proof/attempt.log proof/retry.log')
req('02.02','Run SF3D and verify textured output offline',backend,'sf3d.py primary.sh','proof/attempt.log proof/access.txt','Run and repeat rear inference after checkpoint acquisition.',gate)
req('02.03','Measure SF3D peak memory and 8 GiB feasibility',backend,'primary.sh sf3d.py','proof/attempt.log REPORT.md','Measure full RSS and MLX peak, swap and sustained memory pressure.',gate)
req('02.04','Document primary failure before fallback',qa,'registry.json','proof/access.txt proof/attempt.log proof/fallback.log')
req('02.05','Acquire and verify TripoSR CPU fallback weights and dependencies',backend,'acquire.sh fallback.sha256 cpu.in cpu.lock','proof/download-verified.txt proof/cpu-install.log')
req('02.06','Perform offline CPU inference and repeat with the same crop',backend,'run.sh reconstruct.py','proof/initial-z-up/log results/rear/log results/front/log proof/repeat.log BLACKBOX.json')
req('02.07','Measure fallback process memory and pressure',qa,'run.sh verify.py','results/rear/memory.log results/front/memory.log REPORT.md')
req('02.08','Verify embedded textures and mesh extraction',qa,'verify.py import_candidate.py','results/front/import.json results/rear/import.json results/paired/import.json')
req('03.01','Load supplied Supernova artwork and prioritize rear view',art,'../Reconstruction/crop.sh rear.png front.png','../Reconstruction/proof/crops.sha256 proof/preservation.log proof/initial-z-up/metrics.json')
req('03.02','Generate actual textured character GLBs from rear and front',art,'reconstruct.py study.sh','results/rear/Supernova.glb results/front/Supernova.glb')
req('03.03','Produce a combined reference texture and compare to canonical views',art,'paired.py view.js build.cjs test.cjs','results/paired/metrics.json Supernova.html proof/browser.json REPORT.md')
req('03.04','Preserve original garment and equipment detail',art,'paired.py retarget.py','trial/control/Supernova.blend trial/proof/Movement.mp4 REPORT.md','Resolve color bleed, helmet and glove detail, cuff fit and joint deformation. Inspect independently.',hold)
req('03.05','Reject visually inferior candidates for release',art,'registry.json','REPORT.md BLACKBOX.json')
req('04.01','Install Blender MCP and integrate with existing Blender',mcp,'../Reconstruction/requirements.lock ../Reconstruction/bridge.py ../Reconstruction/qualify.py','proof/versions.txt proof/mcp-paired.json')
req('04.02','Register Codex MCP and verify scoped interactive inspection',mcp,'inspector.py test_mcp.py ../Reconstruction/server.py','proof/codex.log proof/mcp-rear.json proof/mcp-front.json proof/mcp-paired.json proof/mcp-rigged.json')
req('04.03','Import results and inspect topology, materials and UVs',mcp,'import_candidate.py','results/paired/import.json results/front/import.json results/rear/import.json')
req('04.04','Evaluate rigging and animation compatibility in editable Blender project',mcp,'inspect_rig.py retarget.py','proof/fit.json proof/inspection.json proof/rig.log trial/proof/skin.json')
req('05.01','Test full 3D rider in existing RenderForge path without replacing production',play,'assemble.sh trial/src/view.js trial/src/renderforge.js','trial/ALPINE.html trial/control/Supernova.glb proof/preservation.log')
req('05.02','Preserve existing movement architecture and accepted production files',play,'trial/src/state.js trial/src/kinematics.js trial/src/athlete.js','proof/preservation.log BLACKBOX.json')
req('05.03','Test continuous reversal and third-person downhill camera',play,'trial/tools/browser.mjs trial/tools/record.mjs','trial/proof/browser.json trial/proof/inputs.json trial/proof/Movement.mp4')
req('05.04','Benchmark rendering, frame pacing and resource counts',qa,'trial/tools/bench.mjs cadence.cjs','trial/proof/run-1280-901.json proof/cadence.json REPORT.md')
req('05.05','Qualify sustained 60 fps and physical mobile behavior',qa,'cadence.cjs trial/tools/bench.mjs','proof/sustained-context.txt trial/proof/run-1280-901.json REPORT.md','Repeat on stable power and a physical phone.','Frame pacing varied and mobile checks used emulation.')
req('05.06','Promote only a visually qualified athlete to production',play,'registry.json','REPORT.md BLACKBOX.json','Obtain independent review and operator acceptance before promotion.',hold)
req('06.01','No hosted demos, remote inference, subscriptions or paid calls for this order',backend,'reconstruct.py sf3d.py','results/rear/metrics.json results/front/metrics.json README.md')
req('06.02','No procedural body substitution or new generated artwork',art,'retarget.py paired.py','proof/fit.json proof/repeat.log results/paired/metrics.json')
req('06.03','Avoid unnecessary dependency duplication and uncontrolled memory pressure',backend,'setup.sh run.sh primary.sh assemble.sh','proof/versions.txt proof/postflight.txt results/rear/memory.log')
req('06.04','Deliver editable assets, playable specimen, reference comparison and hardware report',play,'build.cjs assemble.sh verify.py','Supernova.html trial/ALPINE.html trial/control/Supernova.blend trial/control/Supernova.glb REPORT.md')
req('06.05','Deliver BLACKBOX verification and reusable production instructions',qa,'verify.py ledger.py','README.md BLACKBOX.json registry.json')
def pin(p):
    with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
paths=set()
for r in rows:
    for name in r['ImplementationLocation']+r['EvidencePath']:
        path=Path(name)
        assert path.is_file() and path.stat().st_size, name
        paths.add(path)
for p in Path('.').rglob('*'):
    if {'local','__pycache__','node_modules'} & set(p.parts) or p.name.startswith('scope') or p.suffix in ('.zip','.pyc') or p.name.startswith('.') or p.is_symlink():continue
    if p.is_file():paths.add(p)
doc=dict(order='MeshForgeLocalDeployment V0.1',continues='PERCEPTUALFORGE-ALPINE-002',build='trial/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={str(p):pin(p) for p in sorted(paths)})
Path('scope.json').write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
print(len(rows),'requirements and',len(paths),'pinned artifacts')
