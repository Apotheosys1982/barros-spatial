from pathlib import Path
import json,re,hashlib
def load(path):return json.loads(Path(path).read_text())
def sha(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def save(path,data):Path(path).write_text(json.dumps(data,indent=2)+'\n')
d=load('proof/endurance.json')
b=load('proof/latest/benchmark.json')
g=b['gl'];samples=d['samples']
assert d['hash']==sha('Continuity.html')==b['hash']
assert not d['errors'] and all(s['gl']==0 and not s['contextsLost'] for s in samples)
assert '900' in d['tiers'] and samples[-1]['seconds']>=900
assert not b['errors'] and not b['web']
assert all(f['size'][0:2]==f['size'][3:5]==f['size'][5:7] for f in b['frames'].values())
assert not any(load('proof/latest-check.json')[k] for k in ['route','errors'])
assert len(g['actual'])==15 and g['msaa']==4
def span(nums):return [min(nums),max(nums)]
def data(pattern):return [float(re.search(pattern,s['system']).group(1)) for s in samples]
mem={
'vertexAndIndexBytes':g['geometry'],
'residentMaterialRGBA8EstimatedWithMips':g['rgba8mipsEstimate'],
'rgba16fHDRAndDepthAssumingResolvedAndMSAA':1920*1080*12*(1+g['msaa']),
'sourceCubeColor':4*6*256*256*8,
'mirrorColorAndDepthAssumingResolveAndTwoSamples':768*768*12*3,
'directionalShadowDepthOnly':g['shadow']**2*4,
'fourProbeTextures':4*36*10*22*6*8}
save('proof/resources.json',dict(build=d['hash'],host=d['hardware'],device=d['environment'][:5],chrome=d['browser'],launchToReadyMS=d['startup'],routeSeconds=samples[-1]['seconds'],intervals={n:d['tiers'][str(n)] for n in [15,60,300,900]},routeSegments=d['result']['zones'],errors=d['errors'],contextsLost=samples[-1]['contextsLost'],finalGL=samples[-1]['gl'],sampledHeapBytes=span([s['heap'] for s in samples]),shaderCallMS=d['result']['timings'],systemSwapUsageMB=span(data(r'used =\s*([\d.]+)M')),systemFreePercent=span(data(r'percentage: (\d+)%')),lowPower=sorted(set(data(r'lowpowermode\s+(\d+)'))),residentCounts=[s['resource'] for s in [samples[0],samples[-1]]],estimatedBytesAt1080p=mem,subtotalMiB=sum(mem.values())/1048576,geometryStreamSizesBeforeAndAfterCompression=d['environment'][-1],framebuffers=[f['size'] for f in b['frames'].values()],factors=['One continuous offline Chrome run with cumulative intervals. Host also ran a lower-priority two-thread compiler for part of the measurement.','Fresh browser starts can share the OS file cache. rAF intervals measure scheduling and presentation opportunity, not GPU timestamps.','API instrumentation includes compile and link calls. Asynchronous shader stalls cannot be uniquely identified from those calls.','GPU subtotal estimates use four bytes per depth sample and eight per HDR pixel. Driver padding, default framebuffer, generated PMREM, some render targets, decoded sources, CPU staging and heap are separate. Heap is sampled. No physical GPU peak allocation is claimed.','System-wide memory and swap samples include unrelated processes. Benchmark scenes are repeated tour segments grouped by time.']))
