# MeshForge V0.1 • Local hardware and art review

**Disposition — keep the rig as a playable test.** The fallback is viable for generating a textured study on this Mac. Supernova still needs artistic work. No changes to the accepted game.

## Inference

Apple A18 Pro running macOS 26.5.2 with 8 GiB of unified memory. Free disk space was about 20 GiB at preflight. The MLX runtime recognized the device and reported a recommended working set of 5,726,633,984 bytes. The official SF3D file requires account access. The actual model request returned HTTP 401. The loader stopped at the missing checkpoint. Nothing in the TripoSR measurements establishes whether SF3D fits.

| TripoSR CPU pass | Wall seconds | Peak RSS GiB | Lowest sampled system free percentage | System swap used |
|---|---:|---:|---:|---|
| rearInitial | 20.22 | 2.13 | 34% | 636.31M → 737.81M |
| rear | 18.97 | 2.18 | 42% | 737.81M → 780.44M |
| front | 17.75 | 2.20 | 37% | 780.44M → 813.25M |

Process wall time and maximum resident size come from macOS time -l. System samples include other apps. Setup, Blender editing and rigging are excluded. The first CPU attempt failed to resolve a configuration reference. Resolving it before constructing the model fixed the failure. The initial and corrected rear runs produced byte-identical raw GLBs and triplanes. The later export changed the up axis. The rear GLB contains 17,984 triangles and the front contains 18,540. Both have embedded 768 × 768 textures. Each static mesh had one connected body and zero nonmanifold edges after virtual UV seam welding. That check excludes the later boot fit.

## Visual decision

* **Rear first.** The hood, back panel and folds read well. The front of the helmet is inferred and a small spur appears at the heel. Reject this version as a complete athlete.
* **Front.** The visor and feet read more clearly. The inferred back loses jacket color and structure. Reject the original texture for a trailing camera.
* **Combined.** Retain the front geometry for testing. The transfer uses both actual views and leaves the static mesh coordinates unchanged. The hood and the tangerine panel are visible from the trailing camera. Side colors bleed, folds contain baked lighting, the helmet and mittens lack definition and the shoulders compress unevenly during turns. The original artwork has much finer seams. The source crop limits recoverable detail. No independent art acceptance.
* **Rig.** The original deck, bindings and boots remain. The fitted neural cuffs cover a gap seen in the first revision. The retarget removes 33,320 earlier body vertices. The editable scene has 481 timeline frames and 24 bones. The separate runtime skin uses 22,310 vertices and 28,596 triangles. Blender's glTF exporter reported divide, overflow and invalid matrix warnings. Exported positions, weights and normals passed finite-value checks. Across 192 sampled deformations the lowest point relative to the local surface, after removing jump height, ranged from -1.48 to 2.00 mm. This does not establish final joint quality.

## Browser trial

Offline headless Chrome 159.0.8154.108 at 1280 × 720 via ANGLE (Apple, ANGLE Metal Renderer: Apple A18 Pro, Unspecified Version). Active automated reversal for 901.05 s. The 49.6 s silent recording was a separate exercise. The controller completed 10/10 practice gates. Keyboard and two touch-emulated viewports passed turns, jump, landing, restore and remount checks. Physical mobile testing remains open.

| Frame statistic | Result |
|---|---:|
| Browser frames | 42,245 |
| Average fps | 46.88 |
| p50 / p95 / p99 ms | 16.70 / 33.40 / 33.40 |
| Maximum ms | 50.00 |
| Intervals above 50 ms | 0 |
| JS update through submission p95 ms | 2.10 |
| Observed JS heap bytes | 26000000–26000000 |
| Geometry / texture counts | 19–19 / 6–6 |

These are requestAnimationFrame intervals. JS heap figures are coarse, and browser GPU residence, physical scanout latency and total browser process memory were unavailable. At p95 across 61 latest-input samples during the separate recording, the logical update arrived after 18.00 ms and the draw returned after 18.20 ms.

## Frame pacing control

During the sustained trial the Mac was observed on battery in Low Power Mode. The postflight check found it charging on external power. There is no exact switch timestamp. The sustained benchmark log shows 30-second windows near both 30 and 60 fps. The following short runs used identical browser launch settings after the long trial. Low Power Mode was still enabled in these controls.

| Page | FPS | p50 ms | p95 ms | p99 ms |
|---|---:|---:|---:|---:|
| blank | 60.00 | 16.70 | 16.80 | 16.80 |
| baseline | 60.00 | 16.70 | 16.70 | 16.80 |
| trial | 60.00 | 16.70 | 16.70 | 16.80 |
| blank-end | 60.00 | 16.70 | 16.80 | 16.80 |

The windows ran sequentially. They cannot isolate the cause of the pacing changes. There is no performance superiority claim. Repeat on stable external power and physical mobile hardware before setting a production budget.

## Local tools and evidence

The Codex entry blender-meshforge is enabled. A separate MCP client opened the saved scenes, checked live mesh counts and materials against headless Blender, read the rig, repeated queries and confirmed closure without source changes. The bridge is intentionally read-only. Full editing is available in the Blender file. See proof/mcp-*.json, proof/inspection.json, proof/preservation.log, trial/proof, BLACKBOX.json and scope.json. No agent billing or credit savings were measured.
