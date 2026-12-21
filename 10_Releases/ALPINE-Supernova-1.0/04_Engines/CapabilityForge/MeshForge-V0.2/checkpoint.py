"""Record only the V0.2 intake and controlled two-baseline trial. No acceptance implied."""
import json,hashlib,os
from pathlib import Path
os.chdir(Path(__file__).parent)
def load(p):return json.loads(Path(p).read_text())
def sha(p):
    with open(p,'rb') as fd:return hashlib.file_digest(fd,'sha256').hexdigest()
def save(p,d):Path(p).write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
old=Path('../MeshForge')
lab=Path('../../PerceptualForge/ALPINE')
v1=load(old/'scope.json')
for f,d in v1['pinned'].items():assert sha(old/f)==d,f
assert sha(lab/'ALPINE.html')==(lab/'proof/rebuild.log').read_text().split()[0]
assert sha(lab/'control/Supernova.glb')==(lab/'proof/skin-hash.txt').read_text().split()[0]
assert '401' in Path('proof/access.log').read_text()
assert 'No screenshot fallback' in Path('proof/guard.log').read_text()
d=load('proof/matched.json')
r=d['runs']
assert [x['name'] for x in r]==['procedural','tripo','tripo','procedural']
assert len({x['trace'] for x in r})==1 and all(x['bones']==24 for x in r)
for x in r:
    assert x['model']==sha((lab if x['name']=='procedural' else old/'trial')/'control/Supernova.glb')
assert all(x['before']==x['after']==r[0]['before'] for x in r)
assert d['count']==1800
record={'order':'MeshForge V0.2','phase':'Awaiting authorized weights and HD reference','priorPinsVerified':len(v1['pinned']),'priorProceduralBuildPreserved':True,'TripoSR':{'technical':'passed in V0.1','operatorArt':'rejected','release':False},'SF3D':{'access':'GatedRepoError 401','weights':False,'inference':False,'memory':None},'BlenderRefinedHybrid':'pending source mesh','offlineControl':{'runs':r,'framesPerRun':d['count'],'matchingTrace':True,'scope':'short matched control only'},'artisticAcceptance':False,'promotion':False}
save('BLACKBOX.json',record)
table='\n'.join(f"| {x['name']} | {x['triangles']:,} | {x['fps']:.2f} | {x['p95']:.2f} | {x['submit95']:.2f} |" for x in r)
Path('README.md').write_text(f"""# MeshForge V0.2 • Supernova

The operator rejected TripoSR for art. Preserve the V0.1 procedural and neural files for comparison. Neither is selected for the final rider.

## Matched controls

Four sequential offline Chrome {d['browser']} runs at 1280 × 720 with the same ALPINE renderer, 49° trailing camera, original rig scale, daylight, groomed snow and identical steering, compression and jump inputs. Each run measured 1,800 presentations after 120 warmup frames. The harness advances two fixed simulation ticks per presentation. It excludes menus, sound and HUD. Camera, projected skeleton bounds, turn, compression, height and effects matched on the sampled trace. The four runs had the same power snapshots. These short runs cannot establish sustained frame rate. Retain the 46.9 fps V0.1 sustained observation separately.

| Asset | Triangles | FPS | p95 frame ms | p95 JS through submit ms |
|---|---:|---:|---:|---:|
{table}

The camera trace checks joint placement. It cannot validate fabric, silhouette, body volume or joint deformation. Keep the SF3D and Blender-refined entries empty until both have the same rig and original artwork. Compare jacket structure and seams, boot attachment, helmet construction, gloves, material response, shoulders and elbows at neutral, edge change and full compression. Separate albedo from lighting where supported. The installed MLX exporter bakes base color and tangent normals, sets constant roughness and metalness, and does not provide individual fabric, shell and visor materials. Test under two lighting directions before judging illumination separation.

## Resume locally

1. The operator must sign in on the [official model page](https://huggingface.co/stabilityai/stable-fast-3d) and personally review the access conditions. The standard browser download of the pinned model.safetensors can remain in Downloads. No token belongs in a chat or project file.
2. From this directory run `../MeshForge/local/venv/bin/python acquire.py` to verify a downloaded file or fetch with authorized local Hugging Face credentials. This reads the revision, size and SHA-256 from the pinned V0.1 registry. It sends no artwork.
3. Preserve the exact full-resolution Mission Control export in originals. Check it visually and isolate the rear figure with transparent padding at native resolution. Record source, view, original and masked relative paths and both SHA-256 digests in originals/rear.json using input.py. No phone captures, screenshot upscales or old crops. Retain a separate front view for review. Record the new art review before advancing the project gate.
4. Use `sh run.sh` only after the inputs pass review. This isolated runner refuses the old screenshot input. It uses the installed MLX port, guarded local execution and a 512 px pilot bake for memory measurement. No claim about 8 GiB fit or final texture resolution is possible yet. Capture wall time, peak resident and MLX memory and pressure before increasing resolution. Inspect the GLB in Blender before any rig fit. The new asset must remain full 3D.
5. Repeat the short control with `node matched.cjs 1800 proof/repeat.json`. Extend the asset list to include each new fitted candidate before full review. Run the matched sustained tests separately. The earlier 15-minute reference test used the full browser lab. Keep source builds and controls separate. BLACKBOX records evidence only.
""")
rows=[]
def req(k,role,title,code,proof,work='',block=''):
 rows.append(dict(RequirementId='MF02.'+k,Section='Supernova',OriginalInstruction=title,AssignedResponsibility=role,ImplementationLocation=code.split(),EvidencePath=proof.split(),ImplementationStatus='Partial' if work else 'Implemented',VerificationStatus='Pending' if work else 'Verified',OutstandingWork=work,BlockerWhereApplicable=block))
access='Hugging Face returned HTTP 401. Account holder access required.'
art='No original HD turnaround or isolated rear file available.'
wait='SF3D mesh pending authorized checkpoint and art.'
req('01','QA','Retain TripoSR technical baseline and record operator rejection','art.json checkpoint.py','BLACKBOX.json ../MeshForge/BLACKBOX.json')
req('02','Inference','Acquire authorized SF3D MLX checkpoint for local use','acquire.py','proof/access.log','Obtain authorization and verify official file.',access)
req('03','Art','Prioritize rear perspective and reject screenshot substitutes','input.py','proof/guard.log art.json','Verify original HD artwork and preserve canonical identity.',art)
req('04','Inference','Execute local MLX and measure texture, reconstruction time, memory and offline repeatability','run.sh execute.py','proof/access.log proof/guard.log','Measure actual MLX execution.',wait)
req('05','Art','Improve garment shape, folds, stitching, clarity, helmet, gloves, anatomy, materials and joints','art.json','README.md art.json','Review SF3D and Blender refinement under matched lighting and motion.',wait)
req('06','Rendering','Compare prior two rigs under identical scale, camera, lighting and animation','matched.cjs','proof/matched.json BLACKBOX.json')
req('07','Performance','Compare all four candidates, evaluate sustained 60 fps and fidelity','matched.cjs','proof/matched.json README.md','Extend to SF3D and Blender hybrid and run sustained tests.',wait)
req('08','QA','Preserve existing builds and local-only operation without subscriptions or uploads','checkpoint.py execute.py','BLACKBOX.json proof/access.log')
req('09','QA','Require BLACKBOX and separate operator approval','checkpoint.py art.json','BLACKBOX.json art.json','Obtain explicit artistic approval for a new candidate.',wait)
pins={str(f):sha(f)for f in [*Path('.').glob('*.py'),*Path('.').glob('*.sh'),Path('matched.cjs'),Path('art.json'),Path('BLACKBOX.json'),Path('README.md'),Path('proof/matched.json'),Path('proof/access.log'),Path('proof/guard.log'),Path('../MeshForge/trial/ALPINE.html'),lab/'ALPINE.html',old/'scope.json']}
save('scope.json',dict(order='MeshForge V0.2',continues='MeshForgeLocalDeployment V0.1',build='../MeshForge/trial/ALPINE.html',inventory=[x['RequirementId']for x in rows],requirements=rows,pinned=pins))
