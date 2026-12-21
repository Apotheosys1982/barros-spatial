import json, subprocess, concurrent.futures, datetime, pathlib,hashlib
def fetch(url):
 try:return json.loads(subprocess.check_output(['curl','--max-time','8','-fsSL',url]))
 except:return {}
def check(line):
 name,repo,role=line.split(' ',2)
 api='https://api.github.com/repos/'+repo
 r=fetch(api)
 h=fetch(api+'/commits/'+r['default_branch']) if r else {}
 sha=h.get('sha')
 tree=fetch(api+'/git/trees/'+sha) if sha else {}
 files=[f['path'] for f in tree.get('tree',[])]
 return dict(candidateId=name,repositoryURL=r.get('html_url','https://github.com/'+repo),versionOrCommit=sha,license=(r.get('license') or {}).get('spdx_id'),proposedApplication=role,dependencyFootprint='not installed for LightForge',runtimeCost='0 shipped, hypothetical cost unknown',qualificationStatus='metadata only' if sha else 'unverified',verificationEvidence=api,rootEntries=files,lastPush=r.get('pushed_at'),archived=r.get('archived'),integrationDecision='deferred, no runtime imports')
rows="""esbuild evanw/esbuild minification
playwright-core microsoft/playwright Chrome automation and CDP
Three mrdoob/three.js alternative scene framework
BVH gkjohnson/three-mesh-bvh triangle acceleration
PathTracer gkjohnson/three-gpu-pathtracer offline lighting reference
Embree RenderKit/embree native CPU ray tracing
xatlas jpcy/xatlas offline lightmap unwrap
OGL oframe/ogl compact GL wrapper
mugl andykswong/mugl graphics abstraction
gl-matrix toji/gl-matrix transformations
LittleJS KilledByAPixel/LittleJS game runtime
Golf13K KilledByAPixel/Golf13K sizecoding study
Werkkzeug3-Farbrausch farbrausch/fr_public procedural authoring study
Underrun phoboslab/underrun procedural level study
JS13K js13kGames/resources compression techniques
ShaderMinifier laurentlb/Shader_Minifier offline shader minification
Terser terser/terser JS minification
Roadroller lifthrasiir/roadroller JS packing
ZzFX KilledByAPixel/ZzFX procedural audio
CDP ChromeDevTools/devtools-protocol frame telemetry
regl regl-project/regl declarative shader draws
glsl-noise stegu/webgl-noise analytical procedural noise
SDF glslify/glsl-sdf-primitives signed distance studies
SSGI 0beqz/realism-effects indirect light and reflections
raymarcher danielesteban/three-raymarcher SDF raster comparison
meshopt zeux/meshoptimizer mesh compression""".splitlines()
with concurrent.futures.ThreadPoolExecutor(4) as pool: data=list(pool.map(check,rows))
base=pathlib.Path('../../04_Engines/WorldForge')
lock=json.loads((base/'package-lock.json').read_text())['packages']
for row,n in zip(data,['esbuild','playwright-core','three']):
 folder=base/'node_modules'/n
 meta=json.loads((folder/'package.json').read_text())
 lic=next(folder.glob('LICENSE*'))
 row.update(localPackage=n,localVersion=meta['version'],localLicense=meta['license'],licenseSHA256=hashlib.sha256(lic.read_bytes()).hexdigest(),lockIntegrity=lock['node_modules/'+n]['integrity'],dependencyFootprint={'logicalBytes':sum(f.stat().st_size for f in folder.rglob('*') if f.is_file()),'requires':meta.get('dependencies',{}),'platformOptions':list(meta.get('optionalDependencies',{}))})
 if n!='three':row.update(qualificationStatus='local package inspected, see smoke.json for execution',integrationDecision='development only via WorldForge installation')
pathlib.Path('qualification.json').write_text(json.dumps(dict(timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),candidates=data),indent=2))
for r in data:print(r['candidateId'],r['license'],bool(r['versionOrCommit']))
