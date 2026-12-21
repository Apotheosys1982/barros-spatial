# Local execution • RF-ART-005

ANGLE (Apple, ANGLE Metal Renderer: Apple A18 Pro, Unspecified Version). Chrome offline. These figures describe the tested machine only.

|CSS|DPR|Buffer and HDR|Scene samples|Linked transport programs|
|---|---|---|---|---|
|[1280, 720]|1|[1280, 720]|4|18|
|[1920, 1080]|1|[1920, 1080]|4|18|
|[2560, 1440]|1|[2560, 1440]|4|18|
|[3840, 2160]|1|[3840, 2160]|4|18|
|[1280, 720]|2|[2560, 1440]|4|18|

Paired 1080p captures changed 52.73% of pixels by at least five 8-bit steps in any channel when enabling indirect light. Mean display luma rose 2.70 codes. The impact is broad but subtle. The thresholded fraction for the chair was 50.28%. The unthresholded average absolute difference between the 16-offset reference and live was 0.949 codes per channel.

The 768-sample production bake took 108.35 s. Mean linear contributions by diffuse order zero to five for the deterministic 282-texel replay were [0.0098782404, 0.0200858877, 0.0029559482, 0.000624614, 0.0002426516, 1.26262e-05]. The zero bin includes sky and first-hit emission and excludes runtime sun and lamps. See packing.json for raw profile errors. Profiles change both path depth and sample count. They do not prove convergence.

The 400-interval 720p tour averaged 30.00 fps with p95 35.50 ms. Timing below includes a synchronous pixel read after every frame over 30 moving frames after warmup. It is separate from the tour.

|Resolution|FPS|p95 ms|Reported JS heap MiB|Estimated HDR color MiB|
|---|---|---|---|---|
|1280 × 720|50.94|20.70|272.8|35.2|
|1920 × 1080|36.04|28.20|272.8|79.1|
|2560 × 1440|26.53|40.50|272.8|140.6|
|3840 × 2160|15.82|64.90|272.8|316.4|

HDR estimate excludes depth, shadow maps, driver storage, probes and material textures. Full HTML 19,991,858 bytes. Offline ZIP including notices 12,505,263 bytes.

Re-export and rebuilt HTML hashes are in before.txt and verify.log. results.json records door collision, navigation and studio checks. Captures named radiance use the transport test harness name and depict this build. Visual acceptance remains open.

Paired local tour (previous), 400 intervals at 720p, 30.00 fps, p95 35.00 ms.

Paired local tour (current), 400 intervals at 720p, 30.00 fps, p95 35.00 ms.

Previous is AtelierStudy. Current is Meridian. Runs were sequential on the same machine and are subject to browser pacing and thermal variation. The reported heap covers JavaScript, not total application memory.
