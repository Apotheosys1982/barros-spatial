from pathlib import Path as P
import json,re,statistics
read=lambda p:json.load(open(p))
size=read('proof/sizing.json')
a=read('proof/endurance.json')
control=read('proof/routes.json')
R=read('proof/restore.json')
Z=read('proof/resources.json')
acc=read('proof/packing.json')
ref=read('reference/holdout-results.json')
motion=read('proof/edge.json')
versions=read('proof/profile-motion.json')['versions']
compact=versions['compact']
assert versions['modular']['peak']==0 and versions['full']['build']['hash']==size['build']
times_first=read('proof/development-first.json')
assert [x['key'] for x in times_first]==[x['key'] for x in read('reference/development-results.json')]
old=read('../V2/proof/endurance.json')
e=a['tiers']['900']
ranges=lambda seq:'–'.join(f'{f:.1f}' for f in [min(seq),max(seq)])
assert a['hash']==size['build'] and a['result']['frames']==e['n'] and not a['errors']
assert all(not s['gl'] and not s['contextsLost'] for s in a['samples'])
assert all(not r['gl'] for r in control)
assert all(x['run']['hash'] in (size['build'],old['hash']) for x in control)
assert all(r['meta']['file'] for r in Z['files'].values())
route='\n'.join(f"| {r['width']} × {r['height']} | {r['elapsed']/1000:.0f} s | {'Solstice' if r['run']['file']=='Solstice.html' else 'Continuity'} | {r['fps']:.2f} | {r['times']['median']:.1f} | {r['times']['p95']:.1f} | {r['times']['p99']:.1f} | {r['gpu']['mean']:.1f} |" for r in control)
times='\n'.join(f"| {k} s | {a['tiers'][k]['fps']:.2f} | {a['tiers'][k]['median']:.1f} | {a['tiers'][k]['p95']:.1f} | {a['tiers'][k]['p99']:.1f} | {a['tiers'][k]['max']:.1f} |" for k in ['15','60','300','900'])
z=', '.join(f"{k} {v['fps']:.1f}" for k,v in a['result']['zones'].items())
snap=a['samples']
pressure=lambda pattern:ranges([float(re.search(pattern,q['system'])[1]) for q in snap])
swap=pressure(r'used =\s*([.\d]+)M')
mem=pressure(r'free percentage: (\d+)')
rss=pressure(r'shared pages (\d+)')
heap=ranges([q['heap']/1048576 for q in snap])
thermal=sum('No thermal warning level has been recorded' in q['system'] for q in snap)
startup=', '.join(f'{v/1000:.2f}' for v in a['startup'])
zones='\n'.join(f"| {name} | {row['linear_delta']:.4f} | {row['display_delta']['fine']:.2f} |" for name,row in zip(['Entry','Oblique linen','Vanity','Windbreak'],ref))
m=read('proof/mesh.json')
gauss=read('gaussian/proof/runtime.json')['results']
detailed=read('reference/development-results.json')
textile=read('textile/solstice/report.json')
artifact=read('proof/art-invalidation.json')
report=f"""# Solace Garden Residence · Solstice

RF-CEILING-011 · Revision 4.0 · After-action report

[Enter Solstice](Solstice.html) · [Compact edition](Solstice-compact.html) · [Matched views and walkthrough](Review.html) · [Source](RenderForge-Solstice.zip) · [Verification](BLACKBOX.json)

**Review recommendation.** Open the full HTML build first, especially the front, bedroom, garden and shower. This version preserves the original PNG textures. Keep the compact version for portability. Both are local offline applications. Continuity retains the advantage in the matched mean frame rates. The largest visual uncertainty is still the washroom lighting. No artistic, commercial or AAA certification was issued.

## Production flow

```text
Original artwork + scene dimensions → authored features → Spatial IR
    ├─ indexed meshes, SurfaceInk maps and native C++ lighting → WebGL2 HDR
    ├─ original tree → six synthetic depth views → packed hybrid grove ↗
    └─ equivalent mesh export + cameras + material translation → Mitsuba
                             matched images → independent review
```

## What changed

Continuity already supplied the shared compiler, 15 assemblies, full-resolution HDR, material masters, offline native transport, local reflection captures, a planar mirror, the independent renderer and the browser controls. We preserved them and made changes on a separate source copy. The original Solace, Continuity and frozen Ascendant are covered by the [704-item check](proof/preservation.log). A second check independently compared [all 207 Continuity receipt digests](proof/receipt-recheck.json).

* **Exterior.** The circular stone bores now use radial normals and arc-length texture coordinates. The lattice still has 30 openings. Profiles look less stretched in the [4K detail view](proof/latest/4K-detail.jpg). The softened background now has overlapping ridge lines, gullies and a localized windbreak. Near grasses still reveal repetition. Distant foliage sometimes loses crisp tips.
* **Furniture.** The bedroom has a stitched quilt, a separate hanging underlayer and compressed pillows. In the first attempt three sheet vertices intersected the rug. Correcting the corner cleared all 5,893 samples. We rebaked both door states. Seat pillow penetration fell from roughly 73 to 7 mm at the worst sampled point. Pleats are still regular and some pillow tips look angular. [Textile examination](textile/README.md)
* **SurfaceInk.** Original material artwork remains the authority. A ray test on the archived V2 crop resolves the olive linen scatter cushion. It is impossible to confirm the identity of the earlier phone screenshot from three garden illustrations. Bright outliers in the path trace change between sample batches. Close-range luma variation fell on linen and wool. Far linen worsened from 0.730 to 0.802 even though larger spikes became less frequent. The optical effect uses filtered woven relief, packed finish maps and sheen. The kitchen and the architectural plan were retained.
* **Light.** The existing C++ transport gained texture samples on triangle corners, more samples near occlusion, thin glass attenuation and contact-aware filtering. In the fixture, transmission through a solid 12 mm partition was zero. Twelve of fifteen invalid probes were repaired per field. Three remain suppressed. Static open and closed states remain approximations. Changing sunlight independently of the bake is a stress test only.
* **Bathroom.** A fixed cube placed the mirror incorrectly in the glass. Moving the probe and rendering another static reflection left a dark oval. The final panel follows the camera with a local 320² reflection. In the [90-step approach](proof/edge.json), all positions were clear and 72 steps rendered the live panel. The cropped vanity mirror and shower targets together are estimated at 10.17 MiB, down from 20.25 MiB for the former mirror alone. The [mirror transition](optics/differential.json) itself improved from 0.178 to 0.126 display levels of difference. The largest change anywhere on that short path went up from 1.51 to 1.98. Higher-order reflections and transmission remain approximate.
* **Visibility.** A first pass never retired trees behind an opaque wall. An inset full-view wall test and guided prediction enabled eviction and return in a controlled dwell test. Across 66 camera comparisons the visibility masks produced exact framebuffer equality. In this test {sum(v['skips']>0 for v in Z['cases']['pairs'])} views skipped submissions. A forced recovery took {Z['cases']['prefetch']['decodeMs']:.1f} ms of synchronous decode. It can stall a frame if prediction misses. Only the optional canopy can be evicted. Rooms, terrain, walking controls, door state and lighting remain available throughout.

## Is the Gaussian representation worthwhile?

The grove is reconstructed from six synthetic depth and color views. We kept real mesh edges and used projected anisotropic ellipsoids to fill the canopy. The 7,079-cell template occupies 70,790 bytes before wrapper encoding. It is more expensive to distribute than the small procedural source. Explicit meshes are the sharper control. The hybrid is the default artistic experiment, and the plan includes a selector.

| Windbreak | Shared geometry bytes | Whole-scene GPU ms at 960 × 540 | RGB error in affected region vs mesh path trace |
|---|---:|---:|---:|
"""
for k,title in [('mesh','Mesh'),('gaussian','Gaussian'),('hybrid','Hybrid')]:
 g=gauss[k];err=read('gaussian/proof/comparison.json')['results'][k]['masked_rgb_mae']
 report+=f"| {title} | {g['stats']['geometryBufferBytes']:,} | {g['gpuMs']['mean']:.2f} | {err:.2f} |\n"
report+=f"""
Hybrid uses 36.5% less grove geometry memory. Short GPU trials reversed rank, so these timings do not establish a speed advantage. [Spark](gaussian/spark.md) matched the opaque foreground in a fixed-light trial but required an adapter. PlayCanvas compressed PLY round-tripped all center positions after frame correction. It lacks the runtime's packed normal channel. Neither library is required by Solstice. [Engineering decisions, research links and known limitations](proof/decisions.md)

## Distribution, residency and compilation

| Artifact | Bytes |
|---|---:|
| Original Continuity HTML | {size['baseline']:,} |
| Full Solstice HTML | {size['bytes']['native']:,} |
| Compact WebP HTML | {size['bytes']['compact']:,} |
| Modular application including all local scripts | {size['bytes']['local']:,} |
| Editable source archive | {size['sourceArchive']:,} |

The compact profile is {100*(1-size['bytes']['compact']/size['baseline']):.1f}% smaller than Continuity. The full profile is {100*(1-size['bytes']['native']/size['baseline']):.1f}% smaller. The largest mean absolute channel difference in nine compact comparisons was {max(v['mae'] for v in Z['compression'].values()):.3f}/255. The modular build reproduced all nine full-build captures exactly. These are distribution savings. Decoded maps consume roughly the same space in both versions.

In a [moving comparison](proof/profile-motion.json), each profile traced the entire 39-second route in a fresh offline browser. We sampled 8,040 pixels per frame across 936 frames at 960 × 540. All sampled modular values matched. Compact averaged {compact['mae']:.3f} display levels of error per channel and the mean change in that error between frames was {compact['temporal']:.3f}. The largest single-channel difference reached {compact['peak']}/255. A low average can hide conspicuous local differences. Full-frame still comparisons are in [the visual controls](proof/resources.json).

Exact tuple sharing and meshoptimizer indexing reduced encoded geometry from 11.78 MB to 7.39 MB on the same new model. Expanded attribute and index buffers went from 20.63 MB to 13.75 MB before instancing and extra runtime objects. All {sum(v['values'] for v in m.values()):,} compared vertex components matched bit for bit after winding-preserving rotations. A separate uint16 screen found up to {acc['maxPositionErrorMM']:.3f} mm of local error and {acc['spreadMM']:.3f} mm separation at shared positions. The live mesh uses float32. [Memory accounting](proof/sizing.json) estimates material maps with mipmaps at {size['mapRGBA8WithMipsEstimate']/1048576:.1f} MiB. Native 1080p half-float HDR and 4× MSAA require an estimated {size['targets']['nativeHDR']['1920']/1048576:.1f} MiB for resolved and multisampled targets. These figures are estimates of overlapping allocations. The oak KTX2 control saved texture allocation at some visual cost. It was kept out of the production recipe path.

The optional [verification tools](Verification-tools.zip) supplement the source with the final route, UV, invalidation and review checks. Extract beside the source in the same directory. Historical comparison and receipt scripts require the original checkout.

The [independent rebuild](proof/restore.json) used the exact 57,025,699-byte source ZIP, a fresh directory and cached npm packages. Full build time was {R['cold']['compileMs']/1000:.3f} s with zero prior hits. Rebuilding unchanged used {R['warm']['compileMs']/1000:.3f} s. The file matched SHA-256 `{size['build']}`. The other agent also built and smoke-tested a 9.25 m variant with a 1.95 m bay. That proves the documented variation within the kit. Two cache trials overlapped active source edits. A source snapshot fixed the measurement. Roughness invalidated the material recipes and distribution. Camera and canopy policy only invalidated the distribution. The [metadata-only test](proof/art-invalidation.json) invalidated the changed source while retaining identical transport output.

## Matched hardware results

Apple A18 Pro, 8 GiB unified memory, Chrome {R['environment']['chrome']}, WebGL2 via ANGLE Metal. Low Power Mode was enabled and left unchanged. Each pair followed the same path. The figures are single sequential runs. No thermal normalization or statistical speedup is claimed. Frame and GPU columns are milliseconds.

| Resolution | Time | Build | Mean FPS | Median | P95 | P99 | GPU mean |
|---|---:|---|---:|---:|---:|---:|---:|
{route}

## Continuous 1080p stability

The timed route restarts at the garden every 39 seconds. Each row is cumulative. Three fresh launches took {startup} seconds, including browser launch.

| Interval | FPS | Median ms | P95 ms | P99 ms | Max ms |
|---|---:|---:|---:|---:|---:|
{times}

CPU submission for the engine route took {a['result']['submissionTimeMS']['median']:.2f} ms at the median and {a['result']['submissionTimeMS']['p95']:.2f} ms at P95. The GPU timer figures in the paired table sample every eighth frame. Long-run GPU cost is not extrapolated from those trials. The final sample counted {snap[-1]['policy']['evicted']} automatic canopy evictions. The controlled dwell test exercised that path separately.

Across {e['n']:,} frame intervals, {e['over50']} took over 50 ms and {e['over100']} exceeded 100 ms. No recorded WebGL errors or context losses. Section means in FPS were {z}. Mean FPS alone does not guarantee a 30 FPS floor. The five native 3840 × 2160 captures use actual full-size render targets. They establish still-image support only.

JavaScript heap samples ranged from {heap} MiB. Summed Chrome RSS was {rss} KiB across processes, including possible shared pages. System swap in use was {swap} MiB. The system memory tool reported {mem}% free. The OS reported no logged thermal warnings in {thermal}/{len(snap)} samples. This does not measure die temperature. [Raw timing and system samples](proof/endurance.json)

## Independent evaluation

Four views were sealed before integrated correction. Each used fresh Mitsuba transport on the final scene with the windbreak's original meshes. The errors below compare the mesh-mode runtime to that physical control. Hybrid differences are measured [separately](proof/latest/regression.json). The direct-light perturbation at the entry tests robustness, without recomputing its runtime indirect field.

| Held-out position | Linear RGB MAE | Display luma MAE out of 255 |
|---|---:|---:|
{zones}

The held-out traces took {sum(x['seconds'] for x in ref):.1f} seconds in total for the four 49-sample views. The two independent batches agreed on broad structure at all four views and missed the native-pixel threshold on all four. The vanity has the largest error. Two 64 × 48 detail crops at 1280 × 720 ran to 8,192 samples per pixel without meeting the two-step convergence rule. The five development renders reused validated content-addressed results after re-export matched all inputs. The [first-pass times](proof/development-first.json) were {times_first[0]['seconds']:.1f} and {times_first[1]['seconds']:.1f} seconds for the garden and lounge previews, {times_first[2]['seconds']:.1f} seconds for the finish study, and {times_first[3]['seconds']:.1f} and {times_first[4]['seconds']:.1f} seconds for the textile and wood crops. The earlier build identifier in the Gaussian path record refers to the source of that cached trace. The complete [independent review](proof/independent.md) separates artistic defects from numerical differences. The 39 registered visual features have observable correspondence. They are a limited authored inventory.

## Open decisions

Keep Continuity and Ascendant frozen. John retains the decision on Solstice. Prioritize new sealed views of the bathroom bounce and the movement of distant leaf edges before considering release. Unresolved areas also include the three probe sites in each state, distant fabric flicker, conventional glazing approximations, true asynchronous texture streaming, repeatable 60 FPS at 1080p and training Gaussian fields on this device. The missing Metal compiler and storage limit ruled out a training-stack installation. No new hardware, paid compute or hosted processing was used.

[Source and commands](README.md) · [Decisions and alternatives](proof/decisions.md) · [Execution ledger](scope.json) · [Engineering handoff](proof/transfer.json)
"""
P('RESULTS.md').write_text(report)
