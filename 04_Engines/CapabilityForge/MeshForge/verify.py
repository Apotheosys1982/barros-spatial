"""Verify the saved local MeshForge run using only the Python standard library."""
from pathlib import Path
import hashlib, json, math, os, re, struct, sys
os.chdir(Path(__file__).resolve().parent)
if not __debug__: raise SystemExit('Run without -O')
def load(f):return json.loads(Path(f).read_text())
def sha(f):
    with open(f,'rb') as fp:return hashlib.file_digest(fp,'sha256').hexdigest()
def glb(f):
    with open(f,'rb') as fp:
        h=fp.read(20)
        magic,v,size,n,tag=struct.unpack('<4sIII4s',h)
        assert magic==b'glTF' and v==2 and size==Path(f).stat().st_size and tag==b'JSON'
        d=json.loads(fp.read(n))
    assert d['images'] and all('bufferView' in x for x in d['images'])
    assert any('baseColorTexture' in m.get('pbrMetallicRoughness',{}) for m in d['materials'])
    assert all('uri' not in b for b in d['buffers'])
    return d
def q(data,p):return sorted(data)[math.ceil(p*len(data))-1]
def pressure(p):
    log=Path(p).read_text()
    pct=list(map(int,re.findall(r'free percentage: (\d+)%',log)))
    return dict(lowFreePct=min(pct),swapSamples=re.findall(r'used = ([0-9.]+[MG])',log))
def process(folder):
    s=Path(folder+'/log').read_text()
    sec=float(re.search(r'(\d+\.\d+) real',s).group(1))
    rss=int(re.search(r'(\d+) +maximum resident set size',s).group(1))
    assert rss==load(folder+'/metrics.json')['stages']['export']['peakRSS']
    return dict(seconds=sec,peakResidentBytes=rss,**pressure(folder+'/memory.log'))
checkpoints=load('registry.json')
assert '401' in Path('proof/access.txt').read_text() and 'GatedRepo' in Path('proof/access.txt').read_text()
assert 'Failed to open file' in Path('proof/attempt.log').read_text()
assert 'Desktop copies match' in Path('proof/preservation.log').read_text()
for file in ['planes.npy','raw.glb']:
    assert sha('results/rear/'+file)==sha('proof/initial-z-up/'+file)
runs={'rearInitial':process('proof/initial-z-up')}
for side in ['rear','front','paired']:
    folder='results/'+side
    stats=load(folder+'/metrics.json')
    model=folder+'/Supernova.glb'
    imp=load(folder+'/import.json')
    assert sha(model)==stats['sha256']==imp['sha256']
    assert imp['nonmanifoldAfterVirtualWeld']==0 and imp['looseVertices']==0 and imp['uv']==1
    glb(model)
    if side=='paired':
        assert stats['maxCoordinateChange']==0 and imp['textures']==[[1024,1024]]
    else:
        assert stats['device']=='cpu' and stats['pythonSocketGuard'] and stats['input']==sha(side+'.png')
        assert stats['faces']==imp['triangles'] and stats['watertight'] and stats['components']==1
        assert stats['bakedPixels']>0 and imp['textures']==[[768,768]]
        runs[side]={**process(folder),'triangles':stats['faces'],'bytes':stats['bytes']}
viewer=load('proof/browser.json')
browser=load('trial/proof/browser.json')
assert len(viewer['checks'])==9 and len(browser['samples'])==18
for b in (viewer,browser):assert not b['errors'] and not b['requests']
for i in range(0,18,6):
    a,b,c,d,e,f=browser['samples'][i:i+6]
    assert a['state']['yaw']<0<b['state']['yaw'] and abs(c['state']['yaw'])<.23
    assert d['state']['height']>0 and e['state']['height']==0 and f['state']['gate']==0
    for row in (a,b,c,d,e,f):
        assert max(map(abs,row['seen']['bounds']))<=1 and row['seen']['bones']==24
        assert abs(row['state']['camera']-row['state']['yaw'])<1
fit=load('proof/fit.json')
assert fit['removedVertices']==33320 and fit['bodyFaces']>16000
skin=load('trial/proof/skin.json')
assert skin['bones']==24 and len(skin['samples'])==192 and not skin['badNormals']
assert max(skin[k] for k in ('weightError','markerError','bindError'))<1e-4
assert max(map(abs,skin['surfaceBounds']))<.01
asset=glb('trial/control/Supernova.glb')
assert len(asset['skins'][0]['joints'])==24 and not asset.get('animations')
inp=load('trial/proof/inputs.json')
finish=inp['finishState']['inspection']['state']
assert finish['score']==10 and finish['complete']
assert any(e['name']=='LandingCompleted' for e in inp['movement']['inspection']['events'])
latencies=inp['movement']['latencies']+inp['finishState']['latencies']
vid=load('trial/proof/video.json')['streams'][0]
assert int(vid['nb_frames'])==inp['frames'] and vid['width']==1280
app=sha('trial/ALPINE.html')
assert app==Path('trial/proof/rebuild.log').read_text().split()[0]
for file in ['athlete.js','state.js','kinematics.js','renderforge.js','view.js','audio.js']:
    assert sha('trial/src/'+file)==sha('../../PerceptualForge/ALPINE/src/'+file)
print('Assets, capture, offline checks and source comparison passed')
if '--partial' in sys.argv:sys.exit(0)
assert Path('proof/download-verified.txt').read_text().count(': OK')==3
live=load('proof/inspection.json')
assert live['sha256']==sha('trial/control/Supernova.blend') and live['bones']==24 and live['finite'] and live['unchanged']
for scene in ['rear','front','paired','rigged']:
    audit=load('proof/mcp-'+scene+'.json')
    src='trial/control' if scene=='rigged' else 'results/'+scene
    assert audit['unchanged'] and audit['listenerClosed'] and audit['repeat'] and audit['package']=='2.6.7'
    assert audit['sha256']==sha(src+'/Supernova.blend')
    assert audit['rider']['mesh']['vertices']==audit['importCheck']['vertices']
    assert audit['rider']['materials']==audit['importCheck']['materials']
assert audit['rig']['type']=='ARMATURE'
assert 'enabled: true' in Path('proof/codex.log').read_text()
bench=load('trial/proof/run-1280-901.json')
m=bench['metrics']; samples=bench['samples']
assert bench['app']==app and m['seconds']>=900 and not bench['errors'] and all(z['active'] for z in samples)
assert (samples[-1]['ticks']-samples[0]['ticks'])>=120*900
cadence=load('proof/cadence.json')['samples']
assert len(cadence)==4 and cadence[2]['sha256']==app and cadence[2]['active'] and cadence[1]['active']
assert cadence[1]['sha256']==sha('../../PerceptualForge/ALPINE/ALPINE.html')
files=['Supernova.html','trial/ALPINE.html','trial/control/Supernova.glb','trial/control/Supernova.blend','trial/proof/Movement.mp4','trial/proof/run-1280-901.json','proof/cadence.json','front.png','rear.png']
files += ['results/'+x+'/Supernova.glb' for x in ['rear','front','paired']]
receipt=dict(order='MeshForgeLocalDeployment V0.1',production='ALPINE',primary='SF3D code installed. Gated checkpoint HTTP 401. 8 GiB fit unknown.',fallback='TripoSR offline CPU inference passed',inference=runs,
    rawRearRepeatIdentical=True,asset=live,skin={k:v for k,v in skin.items() if k!='samples'},
    comparisonChecks=len(viewer['checks']),movementChecks=len(browser['samples']),automatedGateScore=finish['score'],
    mcp='Codex registration enabled. SDK tested read-only live Blender inspections. No arbitrary code tool.',
    browser=bench['version'],gpu=bench['gpu'],hardware=bench['cpu'],os=bench['os'],memoryBytes=bench['memoryBytes'],
    benchmark=m,meetsPreferredP95=m['interval']['p95']<=16.7,control=cadence,
    recordedInputMs=dict(samples=len(latencies),logicP95=q([x[0] for x in latencies],.95),drawP95=q([x[1] for x in latencies],.95)),
    physicalMobile='untested',visual='Rejected for production. Test only.',independentReview='pending',operatorAcceptance='pending',promotion=False,
    files={f:sha(f) for f in files})
ms=m['interval']
ranges=lambda f: '–'.join(map(str,(min(x[f] for x in samples),max(x[f] for x in samples))))
table='\n'.join(f"| {key} | {r['seconds']:.2f} | {r['peakResidentBytes']/2**30:.2f} | {r['lowFreePct']}% | {r['swapSamples'][0]} → {r['swapSamples'][-1]} |" for key,r in runs.items())
control='\n'.join(f"| {r['label']} | {r['fps']:.2f} | {r['p50']:.2f} | {r['p95']:.2f} | {r['p99']:.2f} |" for r in cadence)
report=f"""# MeshForge V0.1 • Local hardware and art review

**Disposition — keep the rig as a playable test.** The fallback is viable for generating a textured study on this Mac. Supernova still needs artistic work. No changes to the accepted game.

## Inference

{bench['cpu']} running macOS {bench['os']} with {bench['memoryBytes']/2**30:.0f} GiB of unified memory. Free disk space was about 20 GiB at preflight. The MLX runtime recognized the device and reported a recommended working set of 5,726,633,984 bytes. The official SF3D file requires account access. The actual model request returned HTTP 401. The loader stopped at the missing checkpoint. Nothing in the TripoSR measurements establishes whether SF3D fits.

| TripoSR CPU pass | Wall seconds | Peak RSS GiB | Lowest sampled system free percentage | System swap used |
|---|---:|---:|---:|---|
{table}

Process wall time and maximum resident size come from macOS time -l. System samples include other apps. Setup, Blender editing and rigging are excluded. The first CPU attempt failed to resolve a configuration reference. Resolving it before constructing the model fixed the failure. The initial and corrected rear runs produced byte-identical raw GLBs and triplanes. The later export changed the up axis. The rear GLB contains {runs['rear']['triangles']:,} triangles and the front contains {runs['front']['triangles']:,}. Both have embedded 768 × 768 textures. Each static mesh had one connected body and zero nonmanifold edges after virtual UV seam welding. That check excludes the later boot fit.

## Visual decision

* **Rear first.** The hood, back panel and folds read well. The front of the helmet is inferred and a small spur appears at the heel. Reject this version as a complete athlete.
* **Front.** The visor and feet read more clearly. The inferred back loses jacket color and structure. Reject the original texture for a trailing camera.
* **Combined.** Retain the front geometry for testing. The transfer uses both actual views and leaves the static mesh coordinates unchanged. The hood and the tangerine panel are visible from the trailing camera. Side colors bleed, folds contain baked lighting, the helmet and mittens lack definition and the shoulders compress unevenly during turns. The original artwork has much finer seams. The source crop limits recoverable detail. No independent art acceptance.
* **Rig.** The original deck, bindings and boots remain. The fitted neural cuffs cover a gap seen in the first revision. The retarget removes {fit['removedVertices']:,} earlier body vertices. The editable scene has {live['end']-live['start']+1} timeline frames and {live['bones']} bones. The separate runtime skin uses {skin['vertices']:,} vertices and {skin['triangles']:,} triangles. Blender's glTF exporter reported divide, overflow and invalid matrix warnings. Exported positions, weights and normals passed finite-value checks. Across {len(skin['samples'])} sampled deformations the lowest point relative to the local surface, after removing jump height, ranged from {skin['surfaceBounds'][0]*1000:.2f} to {skin['surfaceBounds'][1]*1000:.2f} mm. This does not establish final joint quality.

## Browser trial

Offline headless Chrome {bench['version']} at {bench['width']} × {bench['height']} via {bench['gpu']}. Active automated reversal for {m['seconds']:.2f} s. The 49.6 s silent recording was a separate exercise. The controller completed {finish['score']}/10 practice gates. Keyboard and two touch-emulated viewports passed turns, jump, landing, restore and remount checks. Physical mobile testing remains open.

| Frame statistic | Result |
|---|---:|
| Browser frames | {m['count']:,} |
| Average fps | {m['fps']:.2f} |
| p50 / p95 / p99 ms | {ms['p50']:.2f} / {ms['p95']:.2f} / {ms['p99']:.2f} |
| Maximum ms | {ms['max']:.2f} |
| Intervals above 50 ms | {ms['over50']} |
| JS update through submission p95 ms | {m['updateAndSubmit']['p95']:.2f} |
| Observed JS heap bytes | {ranges('heap')} |
| Geometry / texture counts | {ranges('geometry')} / {ranges('textures')} |

These are requestAnimationFrame intervals. JS heap figures are coarse, and browser GPU residence, physical scanout latency and total browser process memory were unavailable. At p95 across {len(latencies)} latest-input samples during the separate recording, the logical update arrived after {receipt['recordedInputMs']['logicP95']:.2f} ms and the draw returned after {receipt['recordedInputMs']['drawP95']:.2f} ms.

## Frame pacing control

During the sustained trial the Mac was observed on battery in Low Power Mode. The postflight check found it charging on external power. There is no exact switch timestamp. The sustained benchmark log shows 30-second windows near both 30 and 60 fps. The following short runs used identical browser launch settings after the long trial. Low Power Mode was still enabled in these controls.

| Page | FPS | p50 ms | p95 ms | p99 ms |
|---|---:|---:|---:|---:|
{control}

The windows ran sequentially. They cannot isolate the cause of the pacing changes. There is no performance superiority claim. Repeat on stable external power and physical mobile hardware before setting a production budget.

## Local tools and evidence

The Codex entry blender-meshforge is enabled. A separate MCP client opened the saved scenes, checked live mesh counts and materials against headless Blender, read the rig, repeated queries and confirmed closure without source changes. The bridge is intentionally read-only. Full editing is available in the Blender file. See proof/mcp-*.json, proof/inspection.json, proof/preservation.log, trial/proof, BLACKBOX.json and scope.json. No agent billing or credit savings were measured.
"""
if '--write' in sys.argv:
    Path('BLACKBOX.json').write_text(json.dumps(receipt,indent=2,ensure_ascii=False)+'\n')
    Path('REPORT.md').write_text(report)
else:
    assert load('BLACKBOX.json')==receipt and Path('REPORT.md').read_text()==report
print('Verified',app, m['fps'],ms['p95'])
