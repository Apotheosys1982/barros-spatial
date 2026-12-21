# Performance • PF-PIXELDIORAMA-001

MacBook Neo, Apple A18 Pro, 8 GiB, macOS 26.5.2. Chrome 159.0.8154.108 headless on AC or battery policy as found, Low Power Mode reported enabled. No settings changed. No physical iOS device was measured. The numbers describe local browser runs. All frame times are milliseconds. The target is 60 Hz, or 16.67 ms.

## Sustained keyboard traversal

The archived [CP05 build](checkpoints/CP05/Lanternwood.html) ran at 1280 × 720 from 2026-12-19T14:58:13.549Z to 2026-12-19T15:13:15.392Z. A driver alternated W and S across the bridge in Starling Square with two residents, lighting transitions, ambient audio and the normal player camera. The input reversed 340 times. The test stayed in one map. The later marker contrast, navigation refinements, activity routes and district staging have separate short-run results below.

|Run duration|Intervals|Average FPS|Median|P95|P99|Maximum|Over 25 ms|Over 50 ms|
|---|---|---|---|---|---|---|---|---|
|901.78 s|54109|60.00|16.70|16.70|16.80|16.80|0|0|

Game callback P95 2.20. NPC and audio scheduling maxima 0.70 and 1.20. The latter excludes audio-thread work. Browser process RSS in MiB, first / peak / last, was 914.6 / 925.3 / 507.7. Approximate JS heap was 26.3 / 26.3 / 26.3 MiB. RSS sums the browser process family, with possible shared-page double counting. Heap readings are quantized. This evidence cannot exclude small leaks. 0 browser long tasks were reported where supported. We have no separate garbage-collector attribution. Periodic memory polling and ordinary development activity remained present. No second browser benchmark was scheduled at the same time. System pressure and swap samples are in [sustained.json](evidence/sustained.json).

Digest of the measured file is `bc349f63260e3eb328c50e9f7a9a8fd7253a971941544e35ea39fae05fafeb1a`.

## Matched laboratory runs

The first line is the animation clock with the lab held. This establishes the observed cadence ceiling. Each other row samples 74 animation intervals after 20 warm-up callbacks. The player follows the same diagonal turn and bridge route. The timer extension samples queued GPU commands when available. See [raw conditions](evidence/cost.json). CPU is draw submission. Individual effects share passes. Small median differences can be noise. Lighting slots and the shadow pass deserve attention first on less capable hardware.

|Size|Variation|FPS|P95|CPU median|GPU median|
|---|---|---|---|---|---|
|1280 × 720|clock|60.00|16.70|0|0|
|1280 × 720|standard|60.00|16.80|2.1|8.94|
|1280 × 720|{"dof": false, "bloom": false}|60.00|16.70|2|9.12|
|1280 × 720|{"dof": true, "bloom": false}|60.00|16.80|1.6|8.9|
|1280 × 720|{"bloom": true, "dof": false}|60.00|16.70|1.6|9.58|
|1280 × 720|{"shadows": false}|60.00|16.70|1.1|3.37|
|1280 × 720|{"lights": 0}|60.00|16.80|1.5|3.82|
|1280 × 720|{"light": "rain", "lights": 12, "quality": 2048}|60.01|16.80|1.6|12.17|
|1920 × 1080|standard|60.00|16.80|1.6|8.4|
|2560 × 1440|standard|60.00|16.80|1.5|12.1|

The laboratory comparison preceded the bridge and planting corrections. The heavy variant tests rain, twelve shader slots and a 2048 shadow map. It is a stress sample within the predefined scene. It does not bound all possible user-authored worlds.

## Current playable revision

[Release samples](evidence/release.json) at 1280 × 720. Browser 159.0.8154.108. Digest `e84e27ddb073b495033e75922112b2b870cb93198b13c88808601dd553d76992`. These include visible controls, movement and residents. The driver starts in each indicated area, excluding activation stalls from the frame percentiles. The final column estimates geometry buffers plus instance data and base-level RGBA maps, excluding render targets, mipmaps, hardware copies and program storage.

|Area|Seconds|FPS|Median|P95|P99|Calls|Submitted triangles|Actors|Estimated MiB|
|---|---|---|---|---|---|---|---|---|---|
|village|16.1|59.88|16.70|16.70|16.80|91|167000|3|7.8|
|mill|5.0|59.60|16.70|16.70|16.80|94|88710|1|2.8|
|garden|4.9|59.80|16.70|16.70|16.80|84|108986|2|5.3|
|hill|4.9|59.60|16.70|16.80|16.80|84|106092|1|2.8|
|loft|4.9|59.80|16.70|16.70|16.80|48|14082|1|2.5|
|village|6.0|59.84|16.70|16.70|16.80|92|168008|3|7.8|

Frame timing is based on requestAnimationFrame, not display presentation or input latency. Triangle counts reflect renderer submission counters. The standard profile uses four nearest emitters and a 1024 shadow pass. Adjust shadow size or light slots in Laboratory before reducing legibility. The game provides a manual clear-lens setting. Real-time automatic quality scaling is not claimed. See README for rerun commands.
