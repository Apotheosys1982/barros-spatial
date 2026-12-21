# Supernova 3D movement study 03 • engineering receipt

PERCEPTUALFORGE-ALPINE-002 remains open. The current artifact qualifies a local input and camera study. Independent art review, human play testing and operator acceptance remain outstanding.

## Browser and state

A standalone build of 5,070,104 bytes ran in offline Chrome 159.0.8154.108 without a server. The desktop test used 1280 × 720. Touch emulation used 390 × 844 and 844 × 390. No physical phone or orientation test. Three renderer remounts per viewport, one remaining canvas, 18 framing samples and exact restoration of paused state. These checks do not establish a GPU memory ceiling.

A recorded browser exercise finished 10 of 10 practice gates, using keyboard events from an automatic controller. The logical suite completed all four surface variants. A straight run scored 4/10. With sustained opposing steering, the logical request changed on the next 120 Hz step and the direction crossed zero after 241.7 ms on groomed snow. Releasing a full turn settled below 0.02 rad in 800 ms. Response tuning remains subject to play review.

Deterministic stress tests covered 66759 steps, 202 jumps, 19 edge recovery events, 109 state restores and 1246 mutations of disposable presentation payloads. No score divergence. This is not a streaming or full route test.

## Active motion benchmark

Headless Chrome via ANGLE (Apple, ANGLE Metal Renderer: Apple A18 Pro, Unspecified Version) on macOS 26.5.2 with 8 GiB unified memory. Direct file at 1280 × 720 with automated steering, original lab camera, no capture. First two simulated seconds excluded. SHA-256 a6fb1d2e856a760c7b5f258baf0560020d54ac826dce8e3a62f42ec5c1e15584.

| Observation | Value |
|---|---:|
| Active simulation | 901.02 s |
| Sum of frame intervals | 901.05 s |
| Frames | 54065 |
| Average | 60.00 fps |
| Frame p50 | 16.70 ms |
| Frame p95 | 16.70 ms |
| Frame p99 | 16.80 ms |
| Frame max | 16.80 ms |
| Intervals over 50 ms | 0 |
| JS update through render submission, p95 | 1.90 ms |
| Largest sampled geometry count | 22 |
| Largest sampled texture count | 5 |

Frame callback timings include scheduling. The earlier sprite experiment was retired. Its metrics are excluded. Browser heap counters were coarse. System swap and pressure samples in the raw results are machine-wide. No isolated GPU time, combined Chrome memory peak, thermals or end-to-end display latency claim.

The separate recorded input exercise logged 61 event samples. Median and p95 from latest pending event receipt to end of logic were 16.10 and 18.00 ms. Through browser submission they were 16.40 and 18.30 ms. Automated frame-synchronized inputs while recording can bias the sample. No per-device input latency ranking.

## Control rig and production costs

A 16-second motion study sampled at 30 Hz yielded 481 keyed positions per control. Blender was opened headlessly without rendering. After saving and reopening, the exported GLB matched all 24 targets in Three within 0.00327 mm. This is numerical exchange accuracy at sampled instants. It says nothing about human anatomy approval or skin quality. The control GLB and the skinned Supernova GLB are separate artifacts. The control-only timing is in proof/rig.log. The full local rebuild took 3.48 s with maximum resident set size reported at 341,098,496 bytes in proof/repeat.log. Those figures cover rerunning the scripts on this computer. They exclude writing the scripts, design and review. No matched athlete authoring cost, metered agent usage or projected savings.

The runtime GLB contains 24 bones and 78452 triangles in 15 material groups. The script tested each skinned vertex at 192 poses. The lowest point relative to the analytic snow plane ranged from -1.48 to 2.00 mm. The Blender exporter emitted matrix warnings. The GLB scan found only finite attributes, valid indices and weights, unit normals within tolerance and finite deformed positions. This does not certify all surface intersections.

## Failure record

Initial wrist targets exceeded a fixed arm length. Reduced excursion and retested. The verifier originally sampled glTF from zero while the exported first key is at 0.033333 seconds. Sampling the actual first key corrected the apparent 179 mm discrepancy in the first rig test without loosening tolerance. Early surface depth clipping hid the board tail. The active model now uses scene depth and casts a directional shadow. The initial browser probe queried the pose before first render and the first jump probe requested takeoff before minimum speed. The startup query now has a defined first draw, and queued jumps survive an input shorter than the simulation interval while moving.

A shared module link allowed npm to rewrite the hidden cache identity in WHITEOUT. Restored those fields from the matching revision with identical package-lock.json and compared them. Removed the link. The offline npm cache lacked the Three archive, so the lab uses isolated local copies of pinned dependencies. Rebuilding yielded identical HTML. See proof/npm-metadata.diff and proof/preservation.log. The preservation list covers named inputs, not a full filesystem audit.

## Disposition

The movement gate remains open. The operator supplied matching turnaround and equipment boards, and chose a full 3D player. Use Inspect rider for a live comparison. See proof/visual-review.md for timed observations. The jacket, glove and shoulder shapes still read as stylized. Material response and pose-dependent folds need work. The release art gate remains open. See references/revision.md and scope.json. No newly generated imagery, full snow lab, mountain, Gaussian trial or four-way comparison. Keep current assets and review the next revision against these cases.
