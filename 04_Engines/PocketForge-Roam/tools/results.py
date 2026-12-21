from pathlib import Path
import json
def load(f):return json.loads(Path('evidence/'+f+'.json').read_text())
s=load('sustained')
h=s['health']
v=s['summary']
c=load('cost')
r=load('release')
def mb(b):return round(b/(1024**2),1)
def rng(k,factor):return ' / '.join(str(mb(n*factor)) for n in [h[0][k],max(x[k] for x in h),h[-1][k]])
text=f"""# Performance • PF-PIXELDIORAMA-001

MacBook Neo, Apple A18 Pro, 8 GiB, macOS 26.5.2. Chrome {s['browser']} headless on AC or battery policy as found, Low Power Mode reported enabled. No settings changed. No physical iOS device was measured. The numbers describe local browser runs. All frame times are milliseconds. The target is 60 Hz, or 16.67 ms.

## Sustained keyboard traversal

The archived [CP05 build](checkpoints/CP05/Lanternwood.html) ran at 1280 × 720 from {s['start']} to {s['end']}. A driver alternated W and S across the bridge in Starling Square with two residents, lighting transitions, ambient audio and the normal player camera. The input reversed {v['crossings']} times. The test stayed in one map. The later marker contrast, navigation refinements, activity routes and district staging have separate short-run results below.

|Run duration|Intervals|Average FPS|Median|P95|P99|Maximum|Over 25 ms|Over 50 ms|
|---|---|---|---|---|---|---|---|---|
|{v['duration']/1000:.2f} s|{v['frames']}|{v['fps']:.2f}|{v['median']:.2f}|{v['p95']:.2f}|{v['p99']:.2f}|{v['max']:.2f}|{v['over25']}|{v['over50']}|

Game callback P95 {v['cpuP95']:.2f}. NPC and audio scheduling maxima {v['npcMax']:.2f} and {v['audioMax']:.2f}. The latter excludes audio-thread work. Browser process RSS in MiB, first / peak / last, was {rng('rssKB',1024)}. Approximate JS heap was {rng('heap',1)} MiB. RSS sums the browser process family, with possible shared-page double counting. Heap readings are quantized. This evidence cannot exclude small leaks. {len(v['longTasks'])} browser long tasks were reported where supported. We have no separate garbage-collector attribution. Periodic memory polling and ordinary development activity remained present. No second browser benchmark was scheduled at the same time. System pressure and swap samples are in [sustained.json](evidence/sustained.json).

Digest of the measured file is `{s['build']}`.

## Matched laboratory runs

The first line is the animation clock with the lab held. This establishes the observed cadence ceiling. Each other row samples 74 animation intervals after 20 warm-up callbacks. The player follows the same diagonal turn and bridge route. The timer extension samples queued GPU commands when available. See [raw conditions](evidence/cost.json). CPU is draw submission. Individual effects share passes. Small median differences can be noise. Lighting slots and the shadow pass deserve attention first on less capable hardware.

|Size|Variation|FPS|P95|CPU median|GPU median|
|---|---|---|---|---|---|
"""
for a in c['results']:
 label='clock' if a['o'] is None else json.dumps(a['o']) if a['o'] else 'standard'
 text+=f"|{a['w']} × {a['h']}|{label}|{a['fps']:.2f}|{a['p95']:.2f}|{round(a.get('cpu') or 0,2)}|{round(a.get('gpu') or 0,2)}|\n"
text+=f"""
The laboratory comparison preceded the bridge and planting corrections. The heavy variant tests rain, twelve shader slots and a 2048 shadow map. It is a stress sample within the predefined scene. It does not bound all possible user-authored worlds.

## Current playable revision

[Release samples](evidence/release.json) at 1280 × 720. Browser {r['browser']}. Digest `{r['build']}`. These include visible controls, movement and residents. The driver starts in each indicated area, excluding activation stalls from the frame percentiles. The final column estimates geometry buffers plus instance data and base-level RGBA maps, excluding render targets, mipmaps, hardware copies and program storage.

|Area|Seconds|FPS|Median|P95|P99|Calls|Submitted triangles|Actors|Estimated MiB|
|---|---|---|---|---|---|---|---|---|---|
"""
for a in r['results']:
 row=a['sample']
 text+=f"|{a['id']}|{a['duration']/1000:.1f}|{a['fps']:.2f}|{a['median']:.2f}|{a['p95']:.2f}|{a['p99']:.2f}|{row['calls']}|{row['triangles']}|{row['actors']}|{mb(a['geometryBytes']+a['textureBaseBytes'])}|\n"
text+="""
Frame timing is based on requestAnimationFrame, not display presentation or input latency. Triangle counts reflect renderer submission counters. The standard profile uses four nearest emitters and a 1024 shadow pass. Adjust shadow size or light slots in Laboratory before reducing legibility. The game provides a manual clear-lens setting. Real-time automatic quality scaling is not claimed. See README for rerun commands.
"""
Path('Measurements.md').write_text(text)
