# ALPINE · Mac test results

| Chrome at 960 × 720 | FPS | p50 / p95 / p99 ms | Frames | Init ms | Sampled JS heap MB |
|---|---:|---|---:|---:|---:|
| Frozen 012 male, 900 s | 59.88 | 16.7 / 16.7 / 16.8 | 53893 | 698 | 342 |
| Dual athlete staging female, 900 s | 59.80 | 16.7 / 16.8 / 16.8 | 53817 | 634 | 410 |
| Released Versus replay, 120 s | 59.93 | 16.7 / 16.7 / 16.8 | 7192 | 664 | 410 |

The first pair used the same original 3,932-tick Switchback Ridge replay, no rival and the chase camera. The female test ran on the isolated dual-only snapshot before the longer-course update. The final test ran the new 705 m Switchback demo with boosts, flips and the computer racer. Player, rival and ghost were present together on 6334 frames. Peak submitted calls reached 103. A visible flag counts an enabled draw, even when the rider leaves the camera frustum.

The 60 FPS target remains open for sustained final-build play. All figures measure animation-frame callbacks in isolated browser contexts on this Mac. They do not establish GPU presentation rate, network load times or phone performance. Init time starts after script evaluation. Sampled JS heap excludes GPU and native memory. Both athletes preload for menu, race and replay switching. The downloadable web folder is 105,788,441 bytes before transfer compression.

Other development, QA and video export tasks ran on this machine during sampling, including the short Versus test during the second long sample. These are observations under load. Do not infer the relative cost of each rider from a small difference in rates. See proof/bench-frozen-900.json and proof/bench-female-900.json for power and thermal snapshots. The new rig has 147,855 triangles, 25 joints and a 10,679,604 byte runtime GLB.
