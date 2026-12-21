# Local execution • RF-VIS-004

ANGLE (Apple, ANGLE Metal Renderer: Apple A18 Pro, Unspecified Version). Chrome offline. These figures describe the tested machine only.

|CSS|DPR|Buffer and HDR|Scene samples|Linked transport programs|
|---|---|---|---|---|
|[1280, 720]|1|[1280, 720]|4|16|
|[1920, 1080]|1|[1920, 1080]|4|16|
|[2560, 1440]|1|[2560, 1440]|4|16|
|[3840, 2160]|1|[3840, 2160]|4|16|
|[1280, 720]|2|[2560, 1440]|4|16|

Paired 1080p captures changed 57.07% of pixels by at least five 8-bit steps in any channel when enabling indirect light. Mean display luma rose 3.35 codes. The impact is broad but subtle. The thresholded fraction for the chair was 52.20%. The unthresholded average absolute difference between the 16-offset reference and live was 0.930 codes per channel.

The 768-sample production bake took 190.94 s. Mean linear contributions by diffuse order zero to five for the deterministic 282-texel replay were [0.0098932354, 0.0227028109, 0.003391069, 0.0007355461, 0.0002740567, 1.82577e-05]. The zero bin includes sky and first-hit emission and excludes runtime sun and lamps. See packing.json for raw profile errors. Profiles change both path depth and sample count. They do not prove convergence.

The 400-interval 720p tour averaged 54.79 fps with p95 26.50 ms. Timing below includes a synchronous pixel read after every frame over 30 moving frames after warmup. It is separate from the tour.

|Resolution|FPS|p95 ms|Reported JS heap MiB|Estimated HDR color MiB|
|---|---|---|---|---|
|1280 × 720|26.68|42.60|202.2|35.2|
|1920 × 1080|20.07|55.60|202.2|79.1|
|2560 × 1440|15.31|69.10|202.2|140.6|
|3840 × 2160|10.01|105.90|202.2|316.4|

HDR estimate excludes depth, shadow maps, driver storage, probes and material textures. Full HTML 11,231,868 bytes. Offline ZIP including notices 5,947,375 bytes.

Re-export and rebuilt HTML hashes are in before.txt and verify.log. results.json records door collision, navigation and studio checks. Captures named radiance use the transport test harness name and depict this build. Visual acceptance remains open.
