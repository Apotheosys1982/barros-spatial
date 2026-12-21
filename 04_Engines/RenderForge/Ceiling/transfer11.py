from pathlib import Path as P
import hashlib,json,zipfile,os
def put(f,d):
 p=P(f);tmp=p.with_suffix('.rf11-tmp')
 tmp.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
 assert json.loads(tmp.read_text())==d
 os.replace(tmp,p)
def js(f):return json.loads(P(f).read_text())
def digest(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
build=digest('Solstice.html')
verified=js('proof/restore.json')
assert verified['archive']['sha256']==digest('RenderForge-Solstice.zip') and verified['cold']['sha256']==build==verified['warm']['sha256']
assert not js('proof/semantic/correspondence.json')['flags']
r=js('proof/resources.json')
assert all(f['meta']['hash']==digest(f['meta']['file']) for f in r['files'].values())
assert not any(t['n'] for t in r['cases']['pairs'])
assert r['cases']['sleep']['state']=='evicted' and r['cases']['prefetch']['templates']
g=js('proof/latest/benchmark.json')
assert g['hash']==build and not g['errors'] and not g['web']
mesh=js('proof/mesh.json')
for k,v in mesh.items():
 assert v['sha']==next(row['hash'] for row in js('proof/Solstice-compile.json')['steps'] if row['stage']=='mesh-'+k)
z=zipfile.ZipFile('RenderForge-Solstice.zip')
a=js('gaussian/proof/runtime.json')
assert a['build']['hash']==build
native=js('optics/transport.json')
assert native['output']==build
co=js('gaussian/proof/comparison.json')
reuse=js('reference/development-results.json')
assert all(q['build']==build and q['cacheHit'] for q in reuse)
assert co['geometry']==reuse[0]['geometry'] and reuse[0]['path_origin']==co['independent_source']
assert all(q['build']==q['path_origin']==build for q in js('reference/holdout-results.json'))
caps={}
rows=[
 ('mesh2','core/layout.js','Encode reusable indexed geometry with exact split attributes','Float32 buffers, little-endian RF Mesh 1 or 2','Meshoptimizer streams, indexed triangles','node tests/mesh.js','Cyclic triangle rotation allowed. No generalized geometry decimation.','proof/mesh.json','proof/latest/4K-detail.jpg'),
 ('resident-canopy','core/residency.js','Predict and retire optional exterior vegetation','IR resources, camera, guided route and occluders','Scoped draw mask and resource counters','node tests/residence.js','Only windbreak can be unloaded. Scene-specific opaque walls.','proof/resources.json','proof/latest/garden.jpg'),
 ('packed-orchard','gaussian/runtime.js','Select explicit mesh, anisotropic field or hybrid','CPU-fused six-view RGB and depth samples, 10-byte cells','32 placed trees beyond the walking fence','node gaussian/test.mjs Solstice.html','Single source crown. Fixed sort sectors. No general-purpose view synthesis.','gaussian/proof/runtime.json','gaussian/inspect.html'),
 ('wet-room','core/pane.js','Render reflected views for a thin panel and mirror','Transform, camera, material hooks and wet-room bounds','Projected HDR reflection and local fallback','node optics/runtime.mjs Solstice.html','Axis-aligned geometry, no recursive or refractive transport.','proof/edge.json','optics/Solstice-shower.png'),
 ('surface-textile','materials/look.js','Filter calibrated weave and pile while retaining sheen','Fiber models, master art, metric span','Prefiltered height gradients, roughness and surface response','node textile/test.mjs','Inferred optical detail. Far texture flicker needs further work.','textile/solstice/report.json','textile/solstice/approach.mp4'),
 ('boundary-probes','core/native.js','Carry texture samples and pane loss into adaptive transport','18 numbers per triangle, two static configurations','Six directional lobes per sample and contact validity','node optics/transport.mjs Solstice','Three unresolved samples per state. Approximate transmission.','optics/transport.json','proof/latest/living.jpg'),
 ('streamed-zone','core/streams.js','Transfer independently encoded local packages','Standalone inline gzip or three local script resources','Sequential CPU decode for all three startup zones','node compile.js --modular','All core zones still required for startup probes.','proof/resources.json','Review.html'),
 ('detail-reference','reference/trace.py','Compare repeated independent accumulations and unseen perspectives','Canonical scene export and locked cameras','Display statistics and linear RGB residuals','python3 reference/suite.py development','No convergence guarantee. Mesh proxy for radiance field.','reference/holdout-results.json','proof/independent.md')
]
for name,src,purpose,arg,out,cmd,limit,proof,visual in rows:
 assert all(P(f).is_file() for f in [src,proof,visual])
 key='renderforge.solstice.'+name
 caps[key]=dict(Identifier=key,Version='1.0.0',Purpose=purpose,SourceImplementation=src,Dependencies=['package-lock.json','scenes/solstice.json','README.md'],InputContract=arg,OutputContract=out,ExecutionInstructions=cmd,HardwareRequirements='Tested A18 Pro, 8 GiB, macOS, WebGL2/Chrome. See README for offline toolchain.',KnownLimitations=limit,Verification=dict(FunctionalTests=proof,ComparativeTests=['proof/resources.json','proof/mesh.json','reference/holdout-results.json'],PerformanceEvidence=['proof/routes.json','proof/endurance.json'],VisualEvidence=visual,ReproductionInstructions='README.md'),Reuse=dict(ApplicableProductions='Courtyard-compatible scenes',ConfigurationParameters='scenes/schema.json',IntegrationProcedure='Compile in a new directory under a new ID. See skill/SKILL.md.',RequiredAcceptanceChecks=['offline smoke','new visual comparison','off-axis motion','operator review']))
put('proof/transfer.json',dict(source=build,capabilities=caps))
cp='../../../03_Registries/capabilities.json'
ep='../../CapabilityForge/EI/registry.json'
c=js(cp);e=js(ep)
base='04_Engines/RenderForge/Ceiling/'
for key,v in caps.items():
 c['capabilities'][key]=dict(engine='RenderForge',version='1.0.0',contract=base+'proof/transfer.json',entry=base+v['SourceImplementation'],verified_scope=v['Purpose']+'. '+v['KnownLimitations'],receipt='09_Verification/receipts/RF-CEILING-011.json')
for key,pkg,version,org,why,ev in [('Spark-RF011','@sparkjsdev/spark','2.4.0','sparkjsdev/spark','Local offline still control with test-only adapter','spark'),('SplatTransform-RF011','@playcanvas/splat-transform','3.13.1','playcanvas/splat-transform','Compressed PLY exchange and coordinate round trip','exchange')]:
 e[key]=dict(system='RenderForge',source='https://github.com/'+org,npm=pkg,version=version,license='MIT',role=why,stage='executed on Solstice, external evaluation only',evidence='../../RenderForge/Ceiling/gaussian/proof/'+ev+'.json',production=False)
for f,data in [(cp,c),(ep,e)]:
 if js(f)!=data:put(f,data)
items=r['cases']['pairs']
size=dict(build=build,bytes={q:m['total'] for q,m in r['files'].items()},baseline=P('../V2/Continuity.html').stat().st_size,sourceArchive=P('RenderForge-Solstice.zip').stat().st_size,sourceBytes=sum(f.file_size for f in z.infolist()),modularZip=P('Solstice-modular.zip').stat().st_size,geometry={k:sum(t[k] for t in mesh.values()) for k in ['bytesBefore','bytesAfter','decodedBefore','decodedAfter']},streamedGzip=sum(t['packed'] for t in r['files']['native']['stats']['loads']),GIFields=2*1520640,conservativeVisibleMeshBytesExcludingCanopyAndPortal=[min(t['active'] for t in items),max(t['active'] for t in items)],plantBuffers={k:v['stats']['geometryBufferBytes'] for k,v in a['results'].items()},heapAfterStartup=g['gl']['jsHeap'],heapAfter4K=g['heap'],geometryArrayEstimate=g['gl']['geometry'],mapRGBA8WithMipsEstimate=g['gl']['rgba8mipsEstimate'],targets=dict(mirror=9437184,showerColorDepth=320*320*12,shadowDepth32=4096*4096*4,cubeBaseColor=4*6*256*256*8,nativeHDR={str(k):k*(k*9//16)*(8+4)*(1+g['gl']['msaa']) for k in [1280,1920,2560,3840]}),notes='Array estimates include shared/interleaved aliases. Targets assume 4-byte depth and the HDR estimate includes resolve and MSAA color plus depth. These overlap in lifetimes and are not a measurement of unique unified memory or a sum of vendor allocations. Excludes PMREM, driver overhead, compositor, binaries and auxiliary scratch.')
put('proof/sizing.json',size)
print(size['geometry'],size['bytes'])
