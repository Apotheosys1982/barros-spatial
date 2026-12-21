# FG-PERF-002 • Measurement tables

## Endurance run

Offline Chrome 159.0.8154.108 on the 8 GiB Apple A18 Pro at 1280 × 800, balanced profile. The automated run accumulated 928.6 seconds of animation intervals. Browser timing includes traversal, menu changes, stalls and recording. No intervals were cut. Rates are callbacks per second, not confirmed panel presentation. Nearest-rank tail percentiles and median are in milliseconds. A 25 ms threshold identifies intervals longer than 1.5 nominal frames at 60 Hz.

| Path | Intervals | FPS | p50 ms | p95 | p99 | Max | >25 ms | ≥50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All | 55262 | 59.51 | 16.70 | 16.80 | 16.80 | 2966.50 | 261 | 12 |
| garden | 5177 | 58.67 | 16.70 | 16.80 | 33.30 | 50.10 | 114 | 4 |
| pool | 6368 | 58.85 | 16.70 | 16.80 | 33.30 | 50.00 | 122 | 3 |
| deck | 10967 | 59.98 | 16.70 | 16.80 | 16.80 | 33.40 | 4 | 0 |
| sports | 8734 | 60.00 | 16.70 | 16.70 | 16.80 | 16.80 | 0 | 0 |
| portal | 3629 | 59.76 | 16.70 | 16.80 | 16.80 | 66.60 | 12 | 2 |
| room | 5095 | 59.97 | 16.70 | 16.70 | 16.80 | 33.40 | 3 | 0 |
| bird | 10377 | 58.95 | 16.70 | 16.70 | 16.80 | 2966.50 | 5 | 2 |
| flight | 4915 | 59.90 | 16.70 | 16.80 | 16.80 | 150.00 | 1 | 1 |

### Time course

| Minute | FPS | p99 ms | Longest ms | Peak RSS MiB | Peak JS MiB | Geometry range | Thermal codes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 59.90 | 16.80 | 66.60 | 1315 | 102 | 977–1017 | 0 |
| 2 | 59.97 | 16.80 | 33.40 | 1344 | 110 | 1024–1057 | 0 |
| 3 | 59.95 | 16.80 | 33.40 | 1332 | 111 | 1057–1087 | 0 |
| 4 | 59.99 | 16.80 | 33.40 | 1101 | 112 | 1088–1090 | 0 |
| 5 | 60.00 | 16.80 | 16.80 | 1107 | 116 | 1088–1089 | 0 |
| 6 | 60.00 | 16.80 | 16.80 | 1112 | 115 | 1087–1089 | 0 |
| 7 | 60.00 | 16.80 | 16.80 | 1112 | 121 | 1087–1087 | 0 |
| 8 | 60.00 | 16.80 | 16.80 | 1116 | 116 | 1087–1087 | 0 |
| 9 | 59.87 | 16.80 | 33.40 | 1082 | 109 | 1086–1087 | 0 |
| 10 | 53.27 | 33.40 | 2966.50 | 1070 | 115 | 1087–1092 | 0 |
| 11 | 59.77 | 16.80 | 150.00 | 1098 | 116 | 1092–1092 | 0 |
| 12 | 60.00 | 16.80 | 16.80 | 1100 | 125 | 1093–1093 | 0 |
| 13 | 59.97 | 16.80 | 33.40 | 1119 | 129 | 1088–1091 | 0 |
| 14 | 60.00 | 16.80 | 16.80 | 1087 | 115 | 1093–1093 | 0 |
| 15 | 60.00 | 16.80 | 16.80 | 1021 | 121 | 1097–1097 | 0 |
| 16 | 60.00 | 16.80 | 16.80 | 1018 | 130 | 1097–1097 | 0 |

Recording used Chrome screencast JPEGs and an 8 FPS wall-clock sample for the silent MP4. The engine ran independently. 13,862 source frames were received. The longest observed gap between captures was 3010 ms. This is evidence of the route, not a 60 FPS video. The menu precedes the timing window. Stage names cover scripted input windows including approaches and exits, not a claim of continuous contact. The room prompt can switch to exit near a light. Editor operation is checked in a separate run.

Peak sampled Chrome process RSS sum was 1343.6 MiB. The JS heap sample peak was 129.9 MiB. RSS includes shared pages and may double count. Heap size includes garbage before collection. Neither is total unified memory nor an allocation trace. Per-checkpoint values, OS pressure and swap readings are in sustained.json. The thermal column is the macOS process thermal state sampled at checkpoints. Code 0 means nominal. No sensor temperatures inferred.

Run checks found 0 script or page errors, 0 HTTP requests and 0 sampled non-ready WebGL states. Capture status, stage marks, activities, scores and resource states are retained in sustained.json.

## Paired timing controls

Chrome 159.0.8154.108. All three builds ran from local files, at 1280 × 800 offline in fresh pages. Same browser launch flags and same machine. This timing control brackets capture with unrecorded intervals in the same page. The blank control contains one moving DOM square. The earlier cadence.json control used a completely empty page.

| Page | Off FPS | Capture FPS | Off again FPS |
| --- | ---: | ---: | ---: |
| blank | 60.00 | 60.00 | 60.00 |
| WorldForge | 60.00 | 60.00 | 60.00 |
| Frontier-Recreation | 60.00 | 60.00 | 60.00 |
| Frontier-Performance | 60.00 | 60.00 | 60.00 |

The separate cadence.json diagnostic removed frame limiting and GPU synchronization for one throwaway Chrome process. Its throughput is not display refresh. The application loop issues one requestAnimationFrame per draw with a 100 ms simulation clamp, not an application 30 FPS sleep. Daylight and activity timers do not govern rendering. A visible-window control is in window-Frontier-Recreation.json. The host reported a maximum of 60 Hz and Low Power Mode enabled in host.txt. No system policy was changed.

### Matched route

Each release occupied each run position once. The route steps through overview, pool, kitchen, rooftop and park in daylight. The camera targets, CSS viewport and pixel buffers are checked separately from autonomous motion. The browser starts a screencast for each trial. Input and screenshot time is excluded. JS spans the game animation callback including renderer submission. EXT_disjoint_timer_query_webgl2 measures the bracketed GPU elapsed interval where available. These overlapping times cannot be added. Cold start is fresh-page navigation through scene readiness, with no disk cache flush. Each table entry pools measured intervals within the indicated route.

| Build | Pass | Start ms | FPS | p50 ms | p95 | p99 | >25 ms | JS p50 | GPU p50 | GPU N | Draw mean | Triangles mean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| WorldForge | 1 | 704 | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 3.70 | 7.44 | 405 | 828 | 465718 |
| WorldForge | 2 | 690 | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 3.50 | 6.82 | 405 | 828 | 465718 |
| WorldForge | 3 | 735 | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 3.60 | 10.38 | 406 | 826 | 465596 |
| **WorldForge** | all | 704 | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 3.60 | 7.68 | 1216 | 827 | 465677 |
| Frontier-Recreation | 1 | 814 | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 4.30 | 7.27 | 405 | 935 | 546354 |
| Frontier-Recreation | 2 | 882 | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 4.20 | 7.19 | 405 | 935 | 546383 |
| Frontier-Recreation | 3 | 804 | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.20 | 10.96 | 406 | 934 | 546119 |
| **Frontier-Recreation** | all | 814 | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 4.20 | 7.82 | 1216 | 935 | 546285 |
| Frontier-Performance | 1 | 817 | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.20 | 7.36 | 406 | 840 | 512501 |
| Frontier-Performance | 2 | 813 | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.30 | 8.24 | 406 | 838 | 512228 |
| Frontier-Performance | 3 | 854 | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.30 | 8.00 | 405 | 839 | 511842 |
| **Frontier-Performance** | all | 817 | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.30 | 7.73 | 1217 | 839 | 512191 |

#### Comparison by view

| View | Release | FPS | p50 ms | p95 | p99 | >25 ms | JS p50 | GPU p50 | GPU N | Draw mean | Triangles mean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| overview | WorldForge | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 3.90 | 6.99 | 243 | 1121 | 516826 |
| overview | Frontier-Recreation | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.70 | 9.09 | 243 | 1351 | 645783 |
| overview | Frontier-Performance | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 4.70 | 12.26 | 244 | 1237 | 625325 |
| pool | WorldForge | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 3.90 | 7.68 | 243 | 1130 | 518474 |
| pool | Frontier-Recreation | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 4.50 | 7.81 | 243 | 1232 | 629989 |
| pool | Frontier-Performance | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.70 | 11.18 | 243 | 1114 | 613168 |
| kitchen | WorldForge | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 3.00 | 7.06 | 244 | 310 | 416296 |
| kitchen | Frontier-Recreation | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 3.20 | 7.05 | 244 | 315 | 435212 |
| kitchen | Frontier-Performance | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 3.25 | 6.97 | 244 | 284 | 389855 |
| roof-garden | WorldForge | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 3.30 | 8.22 | 243 | 741 | 369454 |
| roof-garden | Frontier-Recreation | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.20 | 7.92 | 243 | 931 | 485937 |
| roof-garden | Frontier-Performance | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.00 | 7.40 | 243 | 791 | 436938 |
| park | WorldForge | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 3.60 | 8.25 | 243 | 836 | 507538 |
| park | Frontier-Recreation | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 4.00 | 7.78 | 243 | 848 | 534962 |
| park | Frontier-Performance | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 4.00 | 7.35 | 243 | 769 | 495705 |
| editor | Frontier-Recreation | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 2.40 | 3.96 | 243 | 140 | 103136 |
| editor | Frontier-Performance | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 1.70 | 3.28 | 243 | 139 | 102557 |
| bird | Frontier-Recreation | 60.00 | 16.70 | 16.80 | 16.80 | 0 | 4.10 | 7.59 | 243 | 586 | 355370 |
| bird | Frontier-Performance | 60.00 | 16.70 | 16.70 | 16.80 | 0 | 3.90 | 6.57 | 243 | 559 | 356312 |

Editor and bird use fresh Play sessions on the two expanded builds only. They are excluded from the pooled five-view daylight route. Party aim follows live actors and can differ.

Matched route errors 0. HTTP requests 0. Each visibility and camera check passed. The scene is animated, so actor positions and exact triangle counts may differ.

## Subsystem isolation

Diagnostic-only source injection in tools/probe.mjs, separate from the shipping build. Extra controls run for 35 callbacks each, in a live world. JS figures include timer cost. Timing windows overlap. Director contains decision and pose, decisions contain route work, and cabin contains court. Very short operations may round to zero. These are samples, not additive savings. Deck stress injects additional permitted riders. A visible scene node is counted by scene traversal before frustum rejection. A shadow pass is counted per eligible shadow light on a requested update. Draw and triangle counts come from Three.js. Bodies refer to active deck riders and three logical court balls, not a separate rigid-body solver.

| Scene | Build | CPU | Render JS | GPU | Wild | Player/nav | Deck | Director | Decide | Route | Pose | Ball/kitten | Party | Habitat | Pool | Interact |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| yard | before | 7.33 | 4.75 | 10.16 | 0.86 | 0.57 | 0.08 | 0.16 | 0.06 | 0.01 | 0.09 | 0.35 | 0.00 | 0.00 | 0.02 | 0.04 |
| deck | before | 9.80 | 5.97 | 9.63 | 1.45 | 0.00 | 0.60 | 0.19 | 0.01 | 0.00 | 0.16 | 0.67 | 0.00 | 0.00 | 0.03 | 0.07 |
| court | before | 9.96 | 5.90 | 13.13 | 1.20 | 1.32 | 0.28 | 0.21 | 0.03 | 0.01 | 0.16 | 0.55 | 0.00 | 0.00 | 0.02 | 0.04 |
| room | before | 4.60 | 1.31 | 4.86 | 1.41 | 0.00 | 0.45 | 0.04 | 0.03 | 0.00 | 0.00 | 0.53 | 0.00 | 0.01 | 0.01 | 0.05 |
| editor | before | 5.26 | 1.84 | 3.96 | 1.75 | 0.00 | 0.35 | 0.05 | 0.03 | 0.00 | 0.01 | 0.45 | 0.00 | 0.20 | 0.02 | 0.07 |
| bird | before | 6.66 | 4.12 | 7.11 | 0.94 | 0.00 | 0.29 | 0.12 | 0.03 | 0.00 | 0.08 | 0.35 | 0.36 | 0.00 | 0.01 | 0.09 |
| yard | after | 6.20 | 4.33 | 9.70 | 0.44 | 0.47 | 0.06 | 0.09 | 0.00 | 0.00 | 0.00 | 0.30 | 0.00 | 0.00 | 0.02 | 0.04 |
| deck | after | 8.94 | 5.48 | 7.34 | 1.40 | 0.00 | 0.34 | 0.17 | 0.00 | 0.03 | 0.00 | 0.60 | 0.00 | 0.00 | 0.03 | 0.07 |
| court | after | 6.31 | 3.95 | 10.49 | 0.35 | 0.86 | 0.14 | 0.12 | 0.00 | 0.00 | 0.00 | 0.40 | 0.00 | 0.00 | 0.01 | 0.04 |
| room | after | 3.09 | 1.75 | 3.96 | 0.11 | 0.00 | 0.04 | 0.03 | 0.00 | 0.00 | 0.00 | 0.06 | 0.00 | 0.02 | 0.02 | 0.07 |
| editor | after | 2.86 | 1.79 | 3.66 | 0.12 | 0.00 | 0.05 | 0.02 | 0.00 | 0.00 | 0.00 | 0.07 | 0.00 | 0.20 | 0.03 | 0.07 |
| bird | after | 10.11 | 6.05 | 7.92 | 1.74 | 0.00 | 0.21 | 0.15 | 0.00 | 0.00 | 0.00 | 0.59 | 0.56 | 0.00 | 0.01 | 0.15 |

### Temporary isolation switches

Each row reports the residual measured work with the named switch applied. “force” requests every shadow refresh. “shadow” suppresses refresh. “lights” hides visible lights. “render” skips scene submission. “cabins” skips cabin behaviors including sports simulation. “habitat” skips the editor and active layout update. “director” skips the companion controller. “wild” skips the wildlife update. Temporary switches are absent from dist. Trial order, scene changes, warmup and real GPU scheduling can reverse short differences. Use the matched route for whole-release comparisons.

| Scene | Build | Switch | CPU ms | GPU ms | Calls | Triangles | Nodes | Lights | Passes | Riders | Geometries | Textures | Programs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| yard | before | normal | 6.82 | 9.14 | 1223 | 593042 | 1756 | 5 | 3 | 1 | 1030 | 26 | 58 |
| yard | before | render | 4.17 | — | 0 | 0 | 1755 | 5 | 0 | 1 | 1030 | 26 | 58 |
| yard | before | lights | 6.03 | 8.08 | 1130 | 561477 | 1755 | 5 | 0 | 1 | 1030 | 26 | 81 |
| yard | before | force | 8.51 | 11.60 | 2213 | 932446 | 1755 | 5 | 35 | 2 | 1030 | 26 | 83 |
| yard | before | shadow | 7.83 | 11.01 | 1148 | 564364 | 1753 | 5 | 0 | 2 | 1030 | 26 | 83 |
| yard | before | wild pool cabins director deck | 6.49 | 11.55 | 1102 | 581213 | 1758 | 5 | 3 | 2 | 1032 | 26 | 83 |
| yard | before | normal | 7.83 | 11.18 | 1102 | 581309 | 1696 | 5 | 3 | 2 | 1032 | 26 | 83 |
| deck | before | normal | 9.62 | 9.21 | 518 | 369365 | 1694 | 5 | 3 | 5 | 1032 | 26 | 83 |
| deck | before | deck | 10.81 | 10.45 | 516 | 368955 | 1693 | 5 | 3 | 5 | 1032 | 26 | 83 |
| deck | before | director | 10.97 | 15.72 | 547 | 379910 | 1693 | 5 | 4 | 4 | 1032 | 26 | 83 |
| deck | before | director deck sports | 8.32 | 14.91 | 516 | 368955 | 1693 | 5 | 3 | 4 | 1032 | 26 | 83 |
| deck | before | normal | 9.98 | 10.05 | 516 | 369456 | 1693 | 5 | 3 | 4 | 1032 | 26 | 83 |
| court | before | normal | 9.29 | 13.17 | 1041 | 628986 | 1693 | 5 | 12 | 2 | 1032 | 26 | 83 |
| court | before | sports | 10.65 | 11.73 | 645 | 475004 | 1693 | 5 | 3 | 2 | 1032 | 26 | 83 |
| court | before | cabins | 9.62 | 9.61 | 639 | 472099 | 1694 | 5 | 3 | 2 | 1032 | 26 | 83 |
| court | before | normal | 10.63 | 13.10 | 792 | 543416 | 1693 | 5 | 4 | 3 | 1032 | 26 | 83 |
| room | before | normal | 3.69 | 5.05 | 120 | 94773 | 224 | 6 | 3 | 3 | 1101 | 32 | 91 |
| room | before | lights | 5.08 | 2.32 | 115 | 90804 | 224 | 6 | 0 | 3 | 1101 | 32 | 95 |
| room | before | wild pool cabins director deck | 2.94 | 5.33 | 120 | 94773 | 224 | 6 | 3 | 3 | 1101 | 32 | 95 |
| room | before | normal | 5.51 | 4.66 | 120 | 94773 | 224 | 6 | 3 | 3 | 1101 | 32 | 95 |
| editor | before | normal | 5.26 | 3.96 | 139 | 104187 | 224 | 6 | 3 | 3 | 1104 | 32 | 97 |
| editor | before | habitat | 5.65 | 4.09 | 139 | 104187 | 224 | 6 | 3 | 3 | 1104 | 32 | 97 |
| bird | before | normal | 6.66 | 7.11 | 699 | 387138 | 1589 | 5 | 4 | 3 | 1038 | 29 | 99 |
| bird | before | party | 10.32 | 7.01 | 655 | 376281 | 1589 | 5 | 3 | 3 | 1038 | 29 | 99 |
| MinorGC | before | events 60 | max ms 2.51 | — | — | — | — | — | — | — | — | — |
| MajorGC | before | events 0 | max ms 0.00 | — | — | — | — | — | — | — | — | — |
| yard | after | normal | 6.26 | 10.67 | 1142 | 568484 | 1756 | 5 | 3 | 0 | 977 | 26 | 59 |
| yard | after | render | 3.49 | — | 0 | 0 | 1756 | 5 | 0 | 1 | 977 | 26 | 59 |
| yard | after | lights | 6.78 | 5.32 | 1059 | 536380 | 1754 | 5 | 0 | 1 | 977 | 26 | 83 |
| yard | after | force | 8.16 | 16.66 | 2024 | 908258 | 1755 | 5 | 35 | 2 | 977 | 26 | 85 |
| yard | after | shadow | 7.99 | 7.33 | 1079 | 543651 | 1753 | 5 | 0 | 2 | 977 | 26 | 85 |
| yard | after | wild pool cabins director deck | 6.36 | 9.77 | 1035 | 560476 | 1758 | 5 | 3 | 2 | 979 | 26 | 85 |
| yard | after | normal | 6.13 | 8.73 | 1036 | 560365 | 1754 | 5 | 3 | 2 | 979 | 26 | 85 |
| deck | after | normal | 9.82 | 7.37 | 498 | 369751 | 1694 | 5 | 3 | 5 | 979 | 26 | 85 |
| deck | after | deck | 8.65 | 7.56 | 522 | 379840 | 1694 | 5 | 4 | 5 | 979 | 26 | 85 |
| deck | after | director | 9.09 | 7.67 | 497 | 369651 | 1694 | 5 | 3 | 5 | 979 | 26 | 85 |
| deck | after | director deck sports | 8.09 | 8.08 | 497 | 369595 | 1693 | 5 | 3 | 5 | 979 | 26 | 85 |
| deck | after | normal | 8.07 | 7.31 | 482 | 367830 | 1695 | 5 | 3 | 4 | 979 | 26 | 85 |
| court | after | normal | 5.98 | 10.14 | 869 | 550111 | 1694 | 5 | 8 | 3 | 979 | 26 | 85 |
| court | after | sports | 4.57 | 10.83 | 608 | 439479 | 1694 | 5 | 3 | 3 | 979 | 26 | 85 |
| court | after | cabins | 4.69 | 7.41 | 605 | 438795 | 1695 | 5 | 3 | 3 | 979 | 26 | 85 |
| court | after | normal | 6.63 | 10.85 | 728 | 492779 | 1694 | 5 | 3 | 2 | 979 | 26 | 85 |
| room | after | normal | 3.05 | 3.91 | 120 | 94773 | 224 | 6 | 3 | 3 | 1048 | 32 | 93 |
| room | after | lights | 3.06 | 2.20 | 115 | 90804 | 224 | 6 | 0 | 3 | 1048 | 32 | 97 |
| room | after | wild pool cabins director deck | 2.65 | 4.13 | 120 | 94773 | 224 | 6 | 3 | 3 | 1048 | 32 | 97 |
| room | after | normal | 3.13 | 4.00 | 120 | 94773 | 224 | 6 | 3 | 3 | 1048 | 32 | 97 |
| editor | after | normal | 2.86 | 3.66 | 139 | 104187 | 224 | 6 | 3 | 3 | 1051 | 32 | 99 |
| editor | after | habitat | 2.89 | 4.09 | 139 | 104187 | 224 | 6 | 3 | 3 | 1051 | 32 | 99 |
| bird | after | normal | 10.11 | 7.92 | 616 | 379439 | 1591 | 5 | 4 | 3 | 1026 | 29 | 102 |
| bird | after | party | 8.79 | 6.81 | 589 | 368973 | 1590 | 5 | 3 | 3 | 1026 | 29 | 102 |
| MinorGC | after | events 50 | max ms 3.09 | — | — | — | — | — | — | — | — | — |
| MajorGC | after | events 0 | max ms 0.00 | — | — | — | — | — | — | — | — | — |

GC durations are Chromium trace slices across the diagnostic session. Nested scavenger and compactor events are retained in raw files but excluded here. They are not attributed to any particular long frame. The heap samples cannot count every allocation.

## Residency and transitions

Two full circuits in an isolated browser. Each sample starts after positioning near the entrance. Entry time includes the fade, keyboard dispatch and readiness polling. Heap collection is explicitly requested only for this retention test after exiting and evicting the warm room. Detailed timing and serialized layouts are in resources.json.

| Room | First ms | Repeat ms | Second exit JS MiB | Second exit geometries | Textures | Leases | Reuses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cedar Lodge | 214 | 181 | 86.24 | 1078 | 29 | 0 | 165 |
| Fern Retreat | 158 | 156 | 87.04 | 1080 | 29 | 0 | 176 |
| Sunrise Loft | 174 | 160 | 87.52 | 1080 | 29 | 0 | 187 |
| Bluebird Lookout | 164 | 150 | 86.96 | 1080 | 29 | 0 | 200 |
| Maple Lodge | 166 | 165 | 86.48 | 1079 | 29 | 0 | 218 |
| Willow Retreat | 153 | 151 | 87.10 | 1080 | 29 | 0 | 230 |
| Clover Loft | 159 | 150 | 87.06 | 1079 | 29 | 0 | 242 |
| Cloud Lookout | 166 | 153 | 86.33 | 1077 | 29 | 0 | 254 |
| Birch Lodge | 153 | 169 | 86.93 | 1076 | 29 | 0 | 268 |
| Laurel Retreat | 153 | 159 | 86.88 | 1078 | 29 | 0 | 280 |
| Honey Loft | 182 | 172 | 87.07 | 1079 | 29 | 0 | 292 |
| Starling Lookout | 150 | 165 | 86.31 | 1077 | 29 | 0 | 304 |

The controlled orange visitor advanced 15 logical steps between hidden samples, returned to tier 0 on entry, and retained its position and remaining activity. The live placement exercise ended with 0.00000 m of residual correction. The resource cache is bounded by entry count subject to active references. Two circuits cannot prove the absence of longer-term growth.

## Touch emulation

No physical phone or portrait trial was run. Landscape touch emulation at 844 × 390 used two touch points and cancellation, Outings, furniture selection, placement and undo, and splash timing with a repeatable hoop target. See mobile.json and continuity.json.

| Path | Intervals | FPS | p50 ms | p95 | p99 | Max | >25 ms | ≥50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| shared deck | 360 | 60.00 | 16.70 | 16.70 | 16.80 | 16.80 | 0 | 0 |
| court | 360 | 60.00 | 16.70 | 16.70 | 16.80 | 16.80 | 0 | 0 |
| lodge | 300 | 60.00 | 16.70 | 16.70 | 16.80 | 16.80 | 0 | 0 |
| editor | 240 | 60.00 | 16.70 | 16.70 | 16.80 | 16.80 | 0 | 0 |
| party | 240 | 60.00 | 16.70 | 16.80 | 16.80 | 16.80 | 0 | 0 |

Party results were 3 of 3. Touch run finished flag True. Page errors 0. External requests 0.

## Browser pacing checks

Independent short controls before and after the main comparisons. The windowed checks used Chrome in the foreground with no screencast. The first headless control used a completely empty page. A diagnostic browser launched with both --disable-frame-rate-limit and --disable-gpu-vsync is included only to assess potential work throughput. Results vary with system state and do not isolate a particular OS policy.

| Run | Page | Visible | Focus | FPS |
| --- | ---: | ---: | ---: | ---: |
| cadence | blank | visible | — | 30.00 |
| cadence | WorldForge | visible | — | 30.00 |
| cadence | Frontier-Recreation | visible | — | 30.00 |
| cadence | blank | visible | — | 30.00 |
| uncapped diagnostic | blank | visible | — | 56.85 |
| uncapped diagnostic | WorldForge | visible | — | 163.93 |
| uncapped diagnostic | Frontier-Recreation | visible | — | 138.62 |
| uncapped diagnostic | blank | visible | — | 56.81 |
| window-Frontier-Recreation | blank | visible | True | 29.99 |
| window-Frontier-Recreation | WorldForge | visible | True | 29.99 |
| window-Frontier-Recreation | Frontier-Recreation | visible | True | 29.99 |
| window-Frontier-Performance | blank | visible | True | 59.95 |
| window-Frontier-Performance | WorldForge | visible | True | 59.98 |
| window-Frontier-Performance | Frontier-Recreation | visible | True | 59.99 |
| window-Frontier-Performance | Frontier-Performance | visible | True | 59.98 |

### First light change

In tools/dusk.mjs only, the comparison variant keeps the same local light slots visible even when intensity is zero. The first two columns after startup count WebGL program links and the longest interval in 26 callbacks after switching from daylight to blue hour. The final two columns repeat that change after a switch back. Start includes navigation and scene readiness. Chrome can reuse driver caches across fresh launches.

| Variant | Start ms | Links | Max ms | Repeat links | Repeat max |
| --- | ---: | ---: | ---: | ---: | ---: |
| dist/index.html | 1148 | 24 | 216.70 | 0 | 16.70 |
| evidence/stable.html | 2623 | 0 | 16.80 | 0 | 16.80 |
| evidence/stable.html | 987 | 0 | 16.80 | 0 | 16.80 |
| dist/index.html | 1008 | 24 | 216.60 | 0 | 16.80 |

Separate daylight comparison on the five presets in fresh browsers, same order as the link test, no capture. The variant is a diagnostic generated from source by tools/dusk.mjs.

| Variant | Start ms | Samples | JS p50 ms | GPU p50 ms |
| --- | ---: | ---: | ---: | ---: |
| dist/index.html | 1046 | 332 | 4.50 | 12.25 |
| evidence/stable.html | 1015 | 330 | 4.20 | 8.60 |
| evidence/stable.html | 1038 | 331 | 4.30 | 11.50 |
| dist/index.html | 1078 | 330 | 4.50 | 9.67 |

### Outdoor follow-up

Two builds in forward and reverse order per capture condition. Each view has 1.5 s of warmup and 2.4 s measured on a fresh page per run. Same preset checks as the main route. Read per-pass variability alongside aggregate timing.

| Capture | Build | View | FPS | p99 ms | JS p50 | GPU p50 | GPU p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| False | Frontier-Recreation | overview | 60.00 | 16.80 | 4.70 | 7.72 | 11.38 |
| False | Frontier-Recreation | pool | 60.00 | 16.80 | 4.80 | 7.47 | 9.47 |
| False | Frontier-Performance | overview | 60.00 | 16.80 | 4.60 | 9.78 | 12.64 |
| False | Frontier-Performance | pool | 60.00 | 16.80 | 4.80 | 11.99 | 16.95 |
| False | Frontier-Performance | overview | 60.00 | 16.80 | 4.90 | 10.40 | 15.13 |
| False | Frontier-Performance | pool | 60.00 | 16.80 | 4.90 | 12.12 | 16.51 |
| False | Frontier-Recreation | overview | 60.00 | 16.80 | 4.80 | 12.24 | 14.22 |
| False | Frontier-Recreation | pool | 60.00 | 16.80 | 4.80 | 12.67 | 14.10 |
| True | Frontier-Recreation | overview | 60.00 | 16.80 | 4.70 | 10.88 | 14.65 |
| True | Frontier-Recreation | pool | 60.00 | 16.80 | 4.40 | 11.82 | 14.44 |
| True | Frontier-Performance | overview | 60.00 | 16.80 | 4.60 | 7.93 | 9.21 |
| True | Frontier-Performance | pool | 60.00 | 16.80 | 4.50 | 8.55 | 10.84 |
| True | Frontier-Performance | overview | 60.00 | 16.80 | 4.70 | 7.13 | 10.92 |
| True | Frontier-Performance | pool | 60.00 | 16.80 | 4.50 | 7.22 | 7.83 |
| True | Frontier-Recreation | overview | 60.00 | 16.80 | 4.80 | 7.56 | 9.49 |
| True | Frontier-Recreation | pool | 60.00 | 16.80 | 4.40 | 8.34 | 9.91 |

### Isolated batching switch

The diagnostic-only bundle switches between submitting the same villa pieces individually and in groups inside a single page. Four windows per setting and view in alternating forward and reverse order. Each window measures 850 ms after a 260 ms pause. This cannot eliminate GPU clock changes.

| View | Batch | Callbacks | Calls mean | JS p50 | GPU p50 | GPU p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| overview | False | 204 | 1337 | 4.80 | 9.96 | 14.02 |
| overview | True | 204 | 1211 | 4.90 | 9.74 | 14.46 |
| pool | False | 204 | 1329 | 4.80 | 11.47 | 14.38 |
| pool | True | 204 | 1108 | 4.80 | 12.69 | 14.17 |
