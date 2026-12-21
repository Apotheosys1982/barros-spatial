# Solace Garden Residence · Solstice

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
* **Visibility.** A first pass never retired trees behind an opaque wall. An inset full-view wall test and guided prediction enabled eviction and return in a controlled dwell test. Across 66 camera comparisons the visibility masks produced exact framebuffer equality. In this test 44 views skipped submissions. A forced recovery took 34.8 ms of synchronous decode. It can stall a frame if prediction misses. Only the optional canopy can be evicted. Rooms, terrain, walking controls, door state and lighting remain available throughout.

## Is the Gaussian representation worthwhile?

The grove is reconstructed from six synthetic depth and color views. We kept real mesh edges and used projected anisotropic ellipsoids to fill the canopy. The 7,079-cell template occupies 70,790 bytes before wrapper encoding. It is more expensive to distribute than the small procedural source. Explicit meshes are the sharper control. The hybrid is the default artistic experiment, and the plan includes a selector.

| Windbreak | Shared geometry bytes | Whole-scene GPU ms at 960 × 540 | RGB error in affected region vs mesh path trace |
|---|---:|---:|---:|
| Mesh | 1,643,484 | 13.51 | 25.95 |
| Gaussian | 495,950 | 9.84 | 33.66 |
| Hybrid | 1,044,314 | 12.77 | 28.70 |

Hybrid uses 36.5% less grove geometry memory. Short GPU trials reversed rank, so these timings do not establish a speed advantage. [Spark](gaussian/spark.md) matched the opaque foreground in a fixed-light trial but required an adapter. PlayCanvas compressed PLY round-tripped all center positions after frame correction. It lacks the runtime's packed normal channel. Neither library is required by Solstice. [Engineering decisions, research links and known limitations](proof/decisions.md)

## Distribution, residency and compilation

| Artifact | Bytes |
|---|---:|
| Original Continuity HTML | 44,513,314 |
| Full Solstice HTML | 35,135,316 |
| Compact WebP HTML | 14,859,004 |
| Modular application including all local scripts | 35,135,201 |
| Editable source archive | 57,025,699 |

The compact profile is 66.6% smaller than Continuity. The full profile is 21.1% smaller. The largest mean absolute channel difference in nine compact comparisons was 0.450/255. The modular build reproduced all nine full-build captures exactly. These are distribution savings. Decoded maps consume roughly the same space in both versions.

In a [moving comparison](proof/profile-motion.json), each profile traced the entire 39-second route in a fresh offline browser. We sampled 8,040 pixels per frame across 936 frames at 960 × 540. All sampled modular values matched. Compact averaged 0.278 display levels of error per channel and the mean change in that error between frames was 0.435. The largest single-channel difference reached 9/255. A low average can hide conspicuous local differences. Full-frame still comparisons are in [the visual controls](proof/resources.json).

Exact tuple sharing and meshoptimizer indexing reduced encoded geometry from 11.78 MB to 7.39 MB on the same new model. Expanded attribute and index buffers went from 20.63 MB to 13.75 MB before instancing and extra runtime objects. All 8,767,290 compared vertex components matched bit for bit after winding-preserving rotations. A separate uint16 screen found up to 1.853 mm of local error and 0.075 mm separation at shared positions. The live mesh uses float32. [Memory accounting](proof/sizing.json) estimates material maps with mipmaps at 114.2 MiB. Native 1080p half-float HDR and 4× MSAA require an estimated 118.7 MiB for resolved and multisampled targets. These figures are estimates of overlapping allocations. The oak KTX2 control saved texture allocation at some visual cost. It was kept out of the production recipe path.

The optional [verification tools](Verification-tools.zip) supplement the source with the final route, UV, invalidation and review checks. Extract beside the source in the same directory. Historical comparison and receipt scripts require the original checkout.

The [independent rebuild](proof/restore.json) used the exact 57,025,699-byte source ZIP, a fresh directory and cached npm packages. Full build time was 275.006 s with zero prior hits. Rebuilding unchanged used 0.396 s. The file matched SHA-256 `82cf3cf8f4b94f33207400ab1efcdaf9cef374172c1f17d687b84b984da029b6`. The other agent also built and smoke-tested a 9.25 m variant with a 1.95 m bay. That proves the documented variation within the kit. Two cache trials overlapped active source edits. A source snapshot fixed the measurement. Roughness invalidated the material recipes and distribution. Camera and canopy policy only invalidated the distribution. The [metadata-only test](proof/art-invalidation.json) invalidated the changed source while retaining identical transport output.

## Matched hardware results

Apple A18 Pro, 8 GiB unified memory, Chrome 159.0.8154.108, WebGL2 via ANGLE Metal. Low Power Mode was enabled and left unchanged. Each pair followed the same path. The figures are single sequential runs. No thermal normalization or statistical speedup is claimed. Frame and GPU columns are milliseconds.

| Resolution | Time | Build | Mean FPS | Median | P95 | P99 | GPU mean |
|---|---:|---|---:|---:|---:|---:|---:|
| 1280 × 720 | 60 s | Continuity | 59.89 | 16.7 | 17.5 | 17.8 | 12.1 |
| 1280 × 720 | 60 s | Solstice | 59.27 | 16.7 | 17.8 | 23.8 | 12.0 |
| 1920 × 1080 | 60 s | Solstice | 49.22 | 19.7 | 27.1 | 29.1 | 16.1 |
| 1920 × 1080 | 60 s | Continuity | 51.46 | 18.6 | 26.1 | 28.5 | 15.8 |
| 2560 × 1440 | 15 s | Continuity | 34.55 | 29.0 | 35.7 | 40.3 | 23.6 |
| 2560 × 1440 | 15 s | Solstice | 32.79 | 31.4 | 36.6 | 39.1 | 25.1 |

## Continuous 1080p stability

The timed route restarts at the garden every 39 seconds. Each row is cumulative. Three fresh launches took 2.62, 2.49, 2.45 seconds, including browser launch.

| Interval | FPS | Median ms | P95 ms | P99 ms | Max ms |
|---|---:|---:|---:|---:|---:|
| 15 s | 45.62 | 16.7 | 33.4 | 33.4 | 33.5 |
| 60 s | 46.24 | 16.7 | 33.4 | 33.4 | 49.9 |
| 300 s | 43.71 | 16.7 | 33.4 | 33.4 | 83.4 |
| 900 s | 42.19 | 16.7 | 33.4 | 33.4 | 83.4 |

CPU submission for the engine route took 3.10 ms at the median and 8.50 ms at P95. The GPU timer figures in the paired table sample every eighth frame. Long-run GPU cost is not extrapolated from those trials. The final sample counted 0 automatic canopy evictions. The controlled dwell test exercised that path separately.

Across 37,971 frame intervals, 19 took over 50 ms and 0 exceeded 100 ms. No recorded WebGL errors or context losses. Section means in FPS were porch 39.0, living 44.8, bed 42.9, bath 39.3. Mean FPS alone does not guarantee a 30 FPS floor. The five native 3840 × 2160 captures use actual full-size render targets. They establish still-image support only.

JavaScript heap samples ranged from 148.1–262.7 MiB. Summed Chrome RSS was 1160720.0–1308224.0 KiB across processes, including possible shared pages. System swap in use was 1300.9–1348.9 MiB. The system memory tool reported 58.0–61.0% free. The OS reported no logged thermal warnings in 17/17 samples. This does not measure die temperature. [Raw timing and system samples](proof/endurance.json)

## Independent evaluation

Four views were sealed before integrated correction. Each used fresh Mitsuba transport on the final scene with the windbreak's original meshes. The errors below compare the mesh-mode runtime to that physical control. Hybrid differences are measured [separately](proof/latest/regression.json). The direct-light perturbation at the entry tests robustness, without recomputing its runtime indirect field.

| Held-out position | Linear RGB MAE | Display luma MAE out of 255 |
|---|---:|---:|
| Entry | 0.0685 | 27.09 |
| Oblique linen | 0.0340 | 18.46 |
| Vanity | 0.2407 | 31.22 |
| Windbreak | 0.1013 | 19.31 |

The held-out traces took 185.3 seconds in total for the four 49-sample views. The two independent batches agreed on broad structure at all four views and missed the native-pixel threshold on all four. The vanity has the largest error. Two 64 × 48 detail crops at 1280 × 720 ran to 8,192 samples per pixel without meeting the two-step convergence rule. The five development renders reused validated content-addressed results after re-export matched all inputs. The [first-pass times](proof/development-first.json) were 34.3 and 58.5 seconds for the garden and lounge previews, 24.7 seconds for the finish study, and 92.8 and 107.7 seconds for the textile and wood crops. The earlier build identifier in the Gaussian path record refers to the source of that cached trace. The complete [independent review](proof/independent.md) separates artistic defects from numerical differences. The 39 registered visual features have observable correspondence. They are a limited authored inventory.

## Open decisions

Keep Continuity and Ascendant frozen. John retains the decision on Solstice. Prioritize new sealed views of the bathroom bounce and the movement of distant leaf edges before considering release. Unresolved areas also include the three probe sites in each state, distant fabric flicker, conventional glazing approximations, true asynchronous texture streaming, repeatable 60 FPS at 1080p and training Gaussian fields on this device. The missing Metal compiler and storage limit ruled out a training-stack installation. No new hardware, paid compute or hosted processing was used.

[Source and commands](README.md) · [Decisions and alternatives](proof/decisions.md) · [Execution ledger](scope.json) · [Engineering handoff](proof/transfer.json)
