from pathlib import Path
import json,statistics,hashlib
def read(p):return json.loads(Path(p).read_text())
lab=Path('lab/proof')
run=read(lab/'run-1280-905.json')
m=run['metrics'];a=run['samples'];typ=m['interval']
assert m['seconds']>=900 and not run['errors'] and run['app']==hashlib.sha256(Path('lab/ALPINE.html').read_bytes()).hexdigest()
host=[json.loads(x) for x in (lab/'host-905.jsonl').read_text().splitlines()]
power=[r for r in host if 'power' in r]
mib=lambda n:round(n/(1024**2),2)
cost=read('proof/credits.json')
proc=read('proof/processing.json')
meta=read('proof/geometry.json')
skin=read(lab/'skin.json')
assets=read(lab/'exchange.json')['control/D.glb']
cmp=read(lab/'comparison.json')
rates=[(v['frames']-u['frames'])*1000/(v['at']-u['at']) for u,v in zip(a,a[1:]) if v['at']-u['at']>20000]
stat=dict(targetFPS=60,meetsMean=m['fps']>=60,frame=m,peakTreeRSSMiB=mib(max(s['rssKiB'] for s in host)*1024),peakProcessRSSMiB=mib(max(s['largestKiB'] for s in host)*1024),firstAverage=statistics.mean(rates[:3]),lastAverage=statistics.mean(rates[-3:]),segments=rates,thermal=list(set(s['thermal'] for s in power)),supply=sorted(set(s['power'].splitlines()[0] for s in power)),lowPower=sorted(set(str(s['lowPower']) for s in power)),heapMiB=[mib(f(x['heap'] for x in a)) for f in (min,max)],textures=sorted(set(x['textures'] for x in a)),geometry=sorted(set(x['geometry'] for x in a)),scenes=len(cmp['lifecycle']))
Path('proof/performance.json').write_text(json.dumps(stat,indent=2))
measure=read(lab/'variants.json')['metrics'][-1]
assert measure['version']=='D'
jobs=cost['jobs']
table='\n'.join(f"| {k} | {v['elapsedSeconds']:.1f} | {v['exportSeconds']:.1f} | {meta['archive/'+k+'.glb']['triangles']:,} | {mib(meta['archive/'+k+'.glb']['size'])} | {proc[k]['wallSec']} | {proc[k+'-reduce']['wallSec']} |" for k,v in jobs.items())
sizes='\n'.join(f"| {x} | {mib(Path(x).stat().st_size)} |" for x in ['masters/Supernova.blend','masters/Supernova-Motion.glb','lab/control/D.glb','lab/ALPINE.html','lab/proof/Movement.mp4'])
setFPS='met' if stat['meetsMean'] else 'just below'
Path('Performance.md').write_text(f"""# Supernova D • performance and expense

**{m['fps']:.3f} FPS over {m['seconds']:.2f} s** across {m['count']:,} browser frames. This result is {setFPS} the 60 FPS mean objective. A 60 Hz average cannot establish a deadline hit on every frame. The test covers the character practice lane only.

| Browser frame interval | ms |
| --- | ---: |
| Mean | {typ['mean']:.3f} |
| Median | {typ['p50']:.3f} |
| P95 | {typ['p95']:.3f} |
| P99 | {typ['p99']:.3f} |
| Maximum | {typ['max']:.3f} |

{typ['over50']} intervals exceeded 50 ms. Average simulation time was {m['logic']['mean']:.3f} ms. Update through main-thread draw submission after logic averaged {m['updateAndSubmit']['mean']:.3f} ms. Browser scheduling, power limits and GPU work all affect pacing. Frame submission excludes GPU completion and physical display. No GPU timestamps, power-mode comparison or diagnostic attribution to a single bottleneck. The scene draws the skinned rider, dynamic shadows, full-resolution offscreen pass, snow and composition. The next cost comparison should isolate shadow and multisampling expense with this same saved build and motion. No quality setting was reduced during the run.

## Method

{run['cpu']} with {mib(run['memoryBytes'])/1024:g} GiB unified memory, macOS {run['os']}, headless offline Chrome {run['version']}, {run['gpu']}, 1280 × 720. Started {run['start']} and ended {run['end']}. File launch with D selected, default settings, warmup and repeated 12 s interactive-controller demonstration including edge changes, jumps, tucks and braking. The wall-time run was separate from video encoding and Blender processing. Documentation and light file checks continued on the host. This is one run. The older reported 46.9 FPS was not measured under this protocol.

The host reported AC power and Low Power Mode enabled throughout sampling. First and last recorded charging status follow.

```
{power[0]['power']}
{power[-1]['power']}
{chr(10).join(stat['thermal'])}
```

pmset does not supply a temperature trace here. Mean FPS over the first and last three full 30 s windows was {stat['firstAverage']:.2f} and {stat['lastAverage']:.2f}. Raw intervals, host samples and exact application digest are in lab/proof/run-1280-905.json and host-905.jsonl. The run stores interval distributions and repeated counts, not a GPU trace.

## Resources

The two-second process samples peaked at **{stat['peakTreeRSSMiB']} MiB** summed RSS for the Node harness, Chrome and descendants. The largest single process reached {stat['peakProcessRSSMiB']} MiB. Summation can double count shared pages and miss transients. Browser-reported heap range {stat['heapMiB']} MiB is coarse. WebGL counts across sampled windows were {stat['geometry']} geometries and {stat['textures']} textures. Four explicit dispose and recreate cycles returned to one canvas each. There were also three cycles in each desktop and touch regression. This does not prove complete OS or GPU memory reclamation.

The rider has {skin['triangles']:,} triangles across {skin['primitives']} skinned primitives and {skin['bones']} bones. Matched stills used 31–32 scene submissions including environment, shadow and presentation. Nineteen D image maps yield **{mib(assets['rgba8FullMipEstimateBytes'])} MiB** if decoded to RGBA8 with full mips. This excludes render targets and any driver overhead. Variant D parse and setup took {measure['load']:.1f} ms after switching from C. Four reactivations took {', '.join(str(round(k['loadMs'],1)) for k in cmp['lifecycle'])} ms. These exclude initial HTML parsing, first draw and display.

| Artifact | MiB |
| --- | ---: |
{sizes}

## Production

Studio displayed 3,040 credits before this order, 2,830 after three submissions and 2,480 after all eight. The measured decrease of **560** matched the quote allocation of 70 per job. No separate per-job billing record. No additional purchases. The creation jobs overlap. Studio returned identical creation and finish timestamps for every export, so 0.0 indicates unresolved server export time. Downloads took additional time. Inspection and reduction are timed local processes. The deck reused existing geometry.

| Master | Creation s | Export s | Triangles | MiB | Inspect s | Reduce s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
{table}

Eight untouched master files total {mib(sum(v['size'] for k,v in meta.items() if k.startswith('archive/')))} MiB. The final Blender assembly and export pass took {proc['assembly']['wallSec']} s and peaked at {mib(proc['assembly']['peakRSSBytes'])} MiB RSS. A separate reopening check took {proc['reopen']['wallSec']} s. The largest individual high-poly inspection peaked at {mib(max(proc[k]['peakRSSBytes'] for k in jobs))} MiB. These exclude manual review, revisions, network transfer and queue polling. Agent credit usage was unavailable.
""".replace('is met the','meets the').replace('Raw intervals,','Frame summaries,'))
print(stat['peakTreeRSSMiB'],m['fps'],m['seconds'],typ)
