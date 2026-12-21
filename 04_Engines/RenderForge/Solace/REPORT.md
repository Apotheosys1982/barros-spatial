# RF-ARCH-009 • Solace

The operator redirected the order to an original ADU. The residential site, envelope, rooms and garden replace observatory-specific work. Ascendant's recorded Aether.html SHA-256 and its finish8 manifest still match. No Aether geometry, playable, master, artistic macro or code was edited.

## What the tests isolated

| Priority | Observation | Action and evidence | Remaining issue |
|---|---|---|---|
| 1 | The pendant’s original point source was inside an opaque globe. The independent renderer caught the occlusion. The later realtime ceiling patch was much brighter than the matched reference. | Moved the emitter below the diffuser, verified clearance and added analytic occlusion above it. See reference/README.md. | Finite light cutoffs and diffuse field resolution differ. |
| 2 | Recess fill was too strong despite the path already matching. | Rejected the near-black correction. Replaced broad attenuation with calibrated local sky visibility. See proof/pass2 and reference/zones.json. | Static visibility model for this particular entry. |
| 3 | One room probe returned an unrelated surface in the vanity. The first correction also darkened the shower. | Local wash capture, independent probe selection for the panes and a bounded wet-side adjustment. See proof/pass3, pass4 and the final gallery. | Soft reflections with approximate parallax. Aggregate bath error remains slightly above the first pass. |
| 4 | Initial welcome crop hid the perforations and the first guided pan looked past an open door. | Repositioned the camera on axis. Re-timed the approach, turn and closing leaf. Compare proof/obscured.jpg, poses.jpg, poses2.jpg and film.jpg. | The threshold is deliberately dim. Static GI does not follow the door. |
| 5 | The assembled room reads warmer than the source art. | A fixed-camera bounce-off test isolates the fill. Material ablation tests roughness and normal response. The reference also trends warm. Retained the late-day treatment. | Stiffer bedspread, repetitive rear timber and angular foliage remain visible. Review proof/peer.md. |
| 6 | The kitchen destination used its camera position in the lounge to label the view. | A floor-plan jump now keeps its selected destination until movement. Re-tested all labels, clearances, quality switching and navigation. | No real handset or assistive technology certification. |

## Chrome measurement

Chrome 159.0.8154.108, Apple A18 Pro, 8 GiB unified memory. Local file, network unavailable, default native profile, 4-sample half-float framebuffer, 4096² directional shadow, final ACES and sRGB conversion. One observed local page navigation to ready took 1.324 s, excluding browser launch. proof/benchmark.json holds individual animation frame intervals, 146 samples after six warmups per segment. These are browser frame times with the camera advanced by route fraction, not isolated GPU timings or whole-device guarantees.

| Raster | Route | FPS | Median ms | P95 ms |
|---|---|---:|---:|---:|
| 1280 × 720 | Approach | 59.91 | 16.7 | 17.6 |
| 1280 × 720 | Interior | 59.16 | 16.7 | 20.4 |
| 1920 × 1080 | Approach | 55.11 | 17.9 | 22.7 |
| 1920 × 1080 | Interior | 56.15 | 16.7 | 24.2 |

Minimum 30 achieved on the sampled routes. Sustained 60 was not demonstrated. The 2560 and 3840 checks establish buffer dimensions only. The 4K stills are canvas exports. The silent video is a continuous fixed-time capture of the same guided camera in WebGL. It has no cuts, generated gameplay frames or benchmark role.

Wall clock for the 160-sample CPU bake was 125.8 s. A superseded 128-sample bake was cancelled when the source positions changed. The final geometry stream reproduces proof/input.sha. The HTML is 20,633,642 bytes. Recorded mesh buffers were 18,510,108 bytes and RGBA material textures including approximate mips were 90,774,000 bytes. These exclude the light field, reflection caches, HDR, shadow and driver allocations. A single 3840 × 2160 RGBA16F surface at four samples plus a resolved image alone requires about 316 MiB before depth. JS heap snapshots were 183 and 140 MB. Sampled system free percentages ranged from 50 to 64. System swap stayed at 1723.12 MiB in this run. These are not per-process GPU peaks.

## Decisions for the next production

Use the physical feature manifest and isolated projection checks before full-room integration. Recover the comparator, not the fitted attenuation values. Classify discrepancies by geometry, visibility, optical transfer, sampling and navigation. After two failed variants, isolate a mechanism and change the method. Preserve intermediate reports. Three render probes are a useful approximation here. A larger home should partition lighting by room, test mirror-specific planar projection and use independent comparison cameras. Do not infer architectural approval, photorealism, AAA equivalence, commercial readiness or cost from any of these tests.
