# LightForge 0.2 · Salt Hall
BS-SWITCH-LF-001 / LF-INIT-001 v3.0. Independent private experiment. Frontier Ground remains suspended, including integration. Its pre-switch Git status, HEAD, lab state and working archive excluding installed packages are in ../../10_Releases/LF-INIT-001. Verify checkpoint from lab root before any separately authorized resumption. No checkout or reset required.

Open dist/Fidelity.html or dist/Micro.html in Chrome. Click for mouse lock and experimental room sound, Escape releases, drag also works. WASD, L for indirect fill, R for camera reset, P for PNG. Walk left past the entry rails then along the long side to the six steps. Doors and rails are scenery. Pool entry is blocked.

## Build and verification
From here use Node 22.22.3 with the sibling WorldForge locked esbuild 0.28.2 and playwright-core 1.65.2 installation available read-only, Python 3 and Chrome. No development dependencies ship. Run node build.mjs then node test.mjs, node benchmark.mjs and mkdir -p qa/frames followed by node walk.mjs. Recreate silent playback via ffmpeg -framerate 20 -i qa/frames/%d.jpg -pix_fmt yuv420p replay.mp4. Reruns replace local QA files. Independent archive test in ../../08_EngineeringKnowledge/LightForge/acceptance.py. Prior working prototype saved as v0.1.

Scene → validated hall dimensions and seed → JS generators and specialized shader constants → esbuild → standalone HTML and three transport encodings. scene.json uses half extents X/Z, full height, eye XYZ yaw pitch radians, metre scale. Fixed material slot order and key bindings. This compiler handles the hall family only. Preserve canonical clearances and spawn when varying parameters. Validation does not solve arbitrary spatial conflicts. sound false strips the audio generator. Fidelity adds surface erosion, wet patches and 14-sample light shafts. Micro omits these shader paths. Shared seeded cuboids, projection, window-mask shadows, mirror texture and animated water, distance-triggered filtered noise steps and convolved room response. Initial architecture had weaker contrast and an edge seam. Revised with overlapping deck bounds, mirror clipping, clerestory, railings and truss ties. No path tracing, BVH, general GI, calibrated wet BRDF, dynamic object shadows or third backend. Bounce is approximate. Reflection distortion can sample beyond edges. See knowledge register for math and dependency evidence.

## BLACKBOX · tested scope
Headless local Chrome 159.0.8154.107, Apple A18 Pro ANGLE Metal, 1120×700. One stationary 10 s rAF window each. Median/p95/p99 in ms. Startup includes automation polling. JS heap samples exclude GPU and total process. No inference of throughput superiority.
 
|Build|FPS|Intervals|Startup / geometry ms|Sampled JS peak B|Navigation transfer B|
|---|---:|---|---|---:|---:|
|Micro|60.0|16.7 / 16.7 / 16.8|72.7 / 27.3|9152734|8967|
|Fidelity|60.0|16.7 / 16.8 / 16.8|41.6 / 8.3|9236829|9699|

See dist/manifest.json for complete budgets, bytes and hashes. Raw means pre-esbuild HTML after GLSL whitespace reduction. Both ship below 13 KiB so all larger byte ceilings pass on the same content. No larger feature tier claims. Each generates 543312 vertex bytes plus a nominal 4704000-byte mirror target at test resolution. Host swap before/after 1004/1175 MiB, system free 68/72%, not attributable to renderer.

qa contains localhost telemetry and offline file tests, real keyboard movement and pool stop, lock rotation, P downloads, L captures and 245-frame fixed-clock route through the same runtime. Short initial route missed the landing. Five extra input frames reached 2.70 m eye height. Matching frame indices 0,18,90,204,244 include deck detail and reverse view. Initial matched SSIM 0.965 between tracks measures difference only. Light pairs include changing water. Reference images in ../../06_ReferenceLibrary/LightForge are separate analytical evidence, camera transforms unknown. Afterlight has much richer weathering, vaulted structure and light transport. Salt Hall uses a filled basin and simpler rectangular bays. No equivalence claimed. Audio listening, all collision corners, long-duration stability and human acceptance pending.

Recovery graph: BARROS lab receipts and registries → LightForge, WorldForge build and Chrome tools → development only. MotionForge ramp logic informed stair approximation. CharacterForge mesh pipeline and GameAudioForge banks unnecessary for this scene. No distinct ImageForge or SONIC engine in the local engine index. No reverse dependency into the suspended game.
