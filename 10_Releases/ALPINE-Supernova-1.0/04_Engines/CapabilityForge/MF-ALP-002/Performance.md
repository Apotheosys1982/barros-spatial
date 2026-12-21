# Supernova D • performance and expense

**59.996 FPS over 905.05 s** across 54,299 browser frames. This result is just below the 60 FPS mean objective. A 60 Hz average cannot establish a deadline hit on every frame. The test covers the character practice lane only.

| Browser frame interval | ms |
| --- | ---: |
| Mean | 16.668 |
| Median | 16.700 |
| P95 | 16.700 |
| P99 | 16.800 |
| Maximum | 66.600 |

2 intervals exceeded 50 ms. Average simulation time was 0.053 ms. Update through main-thread draw submission after logic averaged 1.382 ms. Browser scheduling, power limits and GPU work all affect pacing. Frame submission excludes GPU completion and physical display. No GPU timestamps, power-mode comparison or diagnostic attribution to a single bottleneck. The scene draws the skinned rider, dynamic shadows, full-resolution offscreen pass, snow and composition. The next cost comparison should isolate shadow and multisampling expense with this same saved build and motion. No quality setting was reduced during the run.

## Method

Apple A18 Pro with 8 GiB unified memory, macOS 26.5.2, headless offline Chrome 159.0.8154.108, ANGLE (Apple, ANGLE Metal Renderer: Apple A18 Pro, Unspecified Version), 1280 × 720. Started 2026-12-20T09:56:22.127Z and ended 2026-12-20T10:11:30.165Z. File launch with D selected, default settings, warmup and repeated 12 s interactive-controller demonstration including edge changes, jumps, tucks and braking. The wall-time run was separate from video encoding and Blender processing. Documentation and light file checks continued on the host. This is one run. The older reported 46.9 FPS was not measured under this protocol.

The host reported AC power and Low Power Mode enabled throughout sampling. First and last recorded charging status follow.

```
Now drawing from 'AC Power'
 -InternalBattery-0 (id=22610019)	38%; charging; (no estimate) present: true
Now drawing from 'AC Power'
 -InternalBattery-0 (id=22610019)	41%; charging; 6:12 remaining present: true
Note: No thermal warning level has been recorded
Note: No performance warning level has been recorded
Note: No CPU power status has been recorded
```

pmset does not supply a temperature trace here. Mean FPS over the first and last three full 30 s windows was 60.00 and 60.00. Frame summaries, host samples and exact application digest are in lab/proof/run-1280-905.json and host-905.jsonl. The run stores interval distributions and repeated counts, not a GPU trace.

## Resources

The two-second process samples peaked at **1425.36 MiB** summed RSS for the Node harness, Chrome and descendants. The largest single process reached 572.98 MiB. Summation can double count shared pages and miss transients. Browser-reported heap range [168.8, 168.8] MiB is coarse. WebGL counts across sampled windows were [19] geometries and [24] textures. Four explicit dispose and recreate cycles returned to one canvas each. There were also three cycles in each desktop and touch regression. This does not prove complete OS or GPU memory reclamation.

The rider has 110,260 triangles across 12 skinned primitives and 24 bones. Matched stills used 31–32 scene submissions including environment, shadow and presentation. Nineteen D image maps yield **152.18 MiB** if decoded to RGBA8 with full mips. This excludes render targets and any driver overhead. Variant D parse and setup took 76.7 ms after switching from C. Four reactivations took 75, 72.2, 72, 71.5 ms. These exclude initial HTML parsing, first draw and display.

| Artifact | MiB |
| --- | ---: |
| masters/Supernova.blend | 119.89 |
| masters/Supernova-Motion.glb | 13.85 |
| lab/control/D.glb | 13.67 |
| lab/ALPINE.html | 43.37 |
| lab/proof/Movement.mp4 | 34.75 |

## Production

Studio displayed 3,040 credits before this order, 2,830 after three submissions and 2,480 after all eight. The measured decrease of **560** matched the quote allocation of 70 per job. No separate per-job billing record. No additional purchases. The creation jobs overlap. Studio returned identical creation and finish timestamps for every export, so 0.0 indicates unresolved server export time. Downloads took additional time. Inspection and reduction are timed local processes. The deck reused existing geometry.

| Master | Creation s | Export s | Triangles | MiB | Inspect s | Reduce s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| body | 201.0 | 0.0 | 4,983,828 | 35.92 | 14.33 | 6.66 |
| jacket | 212.4 | 0.0 | 4,848,896 | 37.24 | 11.69 | 5.55 |
| pants | 213.9 | 0.0 | 4,998,712 | 38.2 | 12.13 | 5.71 |
| helmet | 293.9 | 0.0 | 4,997,376 | 38.99 | 13.12 | 6.11 |
| goggles | 237.6 | 0.0 | 4,880,182 | 37.44 | 12.14 | 6.04 |
| boot | 285.8 | 0.0 | 4,999,202 | 44.98 | 11.13 | 5.71 |
| binding | 287.1 | 0.0 | 4,994,396 | 40.59 | 11.48 | 5.77 |
| glove | 216.6 | 0.0 | 4,965,060 | 38.3 | 11.79 | 6.15 |

Eight untouched master files total 311.67 MiB. The final Blender assembly and export pass took 4.94 s and peaked at 614.84 MiB RSS. A separate reopening check took 2.73 s. The largest individual high-poly inspection peaked at 2536.23 MiB. These exclude manual review, revisions, network transfer and queue polling. Agent credit usage was unavailable.
