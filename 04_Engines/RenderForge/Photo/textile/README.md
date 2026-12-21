# Solstice / textile evidence

[Continuous approach](solstice/approach.mp4) · [Design authority](design.md) · [Runtime measurements](solstice/report.json) · [Continuity measurements](continuity/report.json)

The footage is sampled at 96 fixed camera positions on one approach in the offline production, encoded at 24 fps. This controls playback speed. It gives no real-time performance guarantee. Both builds use the same camera coordinates at 640 × 360. Closing the front door, freezing automatic camera controls and changing only the inspection camera preserve room lighting. The last three rows add a movable direct light locally, with the room bake unchanged. Compare texture contrast at the weave and cushion silhouette at room distance independently.

| Inspection | Continuity | Solstice |
|---|---|---|
| Coverlet and pillow stack | ![Continuity bedroom](continuity/bedroom.jpg) | ![Solstice bedroom](solstice/bedroom.jpg) |
| Side fall and underlayer | ![Continuity hem](continuity/hem.jpg) | ![Solstice hem](solstice/hem.jpg) |
| Living room | ![Continuity room](continuity/room.jpg) | ![Solstice room](solstice/room.jpg) |
| Olive scatter cushion | ![Continuity pad](continuity/pad.jpg) | ![Solstice pad](solstice/pad.jpg) |
| Edge and profile | ![Continuity grazing](continuity/grazing.jpg) | ![Solstice grazing](solstice/grazing.jpg) |
| Olive linen at 18.2 cm | ![Continuity linen](continuity/linen.jpg) | ![Solstice linen](solstice/linen.jpg) |
| Wool at 14.4 cm | ![Continuity boucle](continuity/boucle.jpg) | ![Solstice boucle](solstice/boucle.jpg) |
| Raking fixture at −68° | ![Continuity key-68](continuity/key-68.jpg) | ![Solstice key-68](solstice/key-68.jpg) |
| Frontal fixture | ![Continuity key0](continuity/key0.jpg) | ![Solstice key0](solstice/key0.jpg) |
| Raking fixture at +68° | ![Continuity key68](continuity/key68.jpg) | ![Solstice key68](solstice/key68.jpg) |

## Where the microscopic image came from

The strongest local match to the description is V2/reference/weave-path.png. The supplied garden attachments do not identify the earlier screenshot. The trace receipt matches V2/Solace-V2.html by SHA-256, a different artifact from V2/Continuity.html. [All 63 sampled rays](origin.json) through the recorded 180 × 120 crop reached the living room olive linen cushion (#80804a). The SurfaceInk/linen/color texture uses the upper-right artwork of maps/woven.png with a 6-pixel inset, 615 pixels over 38 cm. The cushion has a shaped envelope and sewn edge. Individual fibers have no geometry. The old material used a sine-product tangent normal field, seeded relief, local color differences and packed surface channels. The path image used Mitsuba 3.9.1 with 512 cumulative samples per pixel, the exported normals and principled response. The wool loop material shown in V2/materials/native-weavemacro.jpg is a separate studio view.

Isolated bright points exceeding the mean luma of four cardinal neighbors by 65 display levels numbered 88 at 512 spp versus 0 in the realtime crop. Only 46 overlapped the 256-spp outliers. Cumulative passes reuse earlier samples. These points are consistent with sampling noise and do not establish a real fiber highlight. The repeating weave survives in both images.

## Geometry and materials

The two seat and back pairs now have separately shaped panels, convex boxing and piping. The soft lower envelope controls pillow sink. Under the stitched cells, independent drape axes round the fold with distributed corner gathers. A first trial put three sheet vertices below the rug. The corrected fold eases the final 6 cm of descent. The lowest sheet surface now clears the 12 mm rug by 2.4 cm. The smallest sampled separation between top textile surfaces was 2.5 cm across 272 rays. Largest sampled cushion sink at low vertices was 7.3 cm in Continuity and 0.7 cm in Solstice. Contact is deliberately approximate. Samples do not exclude collisions between them or guarantee that every seam touches. [Geometry](contact.json) · [Rejected corner](contact-trial.json)

The dominant linen bands in the original albedo averaged along each axis were 104 and 110 cycles per 38 cm by spectral analysis. The relief pattern estimates interlacing from these frequencies without copying RGB into height. Four subsamples, deterministic thread thickness and slope filtering suppress sharp crossings before mipmap construction. Cane uses 21 and 24 cycles per 48 cm. Wool keeps the original 2.27 mm nominal staggered loop pitch and dedicated 1254-pixel master over 32 cm. The production shader uses physical sheen and a roughness contribution at fine crests. These are designed approximations. The crossed threads are exaggerated for visibility, with no individual fibers or measured BSDF.

The locked interior calls for linen, looped wool, quilted construction and woven seats. Cotton and canvas would require a separately calibrated yarn count and tension. A velvet finish requires a stronger directional nap test and a leather surface requires separate pores and reflection behavior. These finishes were excluded from substitution into the production and remain unqualified. There is no hanging textile in the locked assembly.

## Motion and cost

Mean absolute second difference in display luma, followed by the fraction exceeding 10 levels. Each row uses a central 128 × 80 region over 32 horizontal passes with 0.08 mm per sample near and 0.4 mm farther out. This diagnostic includes true image motion, changes to illumination and cushion shape as well as aliasing.

| Track | Continuity | Solstice |
|---|---|---|
| olive | 0.443 (0.0000%) | 0.415 (0.0000%) |
| wool | 0.905 (0.0055%) | 0.781 (0.0000%) |
| olive-far | 0.730 (0.0973%) | 0.802 (0.0492%) |

The near linen and wool tracks showed less frame-to-frame acceleration. On the more distant linen view the mean acceleration rose despite fewer large spikes. The new seat breaks the formerly smooth outline into distinct pads, but the lower pleats still show a repetitive pitch, the cushion remains angular at its tips, and low room light conceals some of the crease work.

Together the nine unique nominal RGBA8 texture chains require 33.75 MiB in Solstice and 33.75 MiB in Continuity including mipmaps. This estimate excludes driver padding, copies, and other materials. Decoded array bytes summed across linen, cane and bouclé batches changed from 2.76 to 2.37 MiB. The native loop field and temporary filtered copy together use 12.00 MiB. [Node recipe timing](calibration.json) is for field construction only.

At +68° in the Solstice production, disabling sheen changed mean absolute green-channel response by 4.733 levels. Disabling both sheen and normal relief changed it by 5.583 levels. Restoring the material gave 0.000 levels of difference. The corresponding five-frame median draw plus forced one-pixel readback times were full 5.800 ms, no-sheen 6.000 ms, flat 4.000 ms, restored 4.300 ms. These include synchronization, other scene work and CPU overhead. Parallel compilation and verification jobs may have overlapped. Do not use these timings for isolated performance ranking. Raw costs arrays in the reports measure submission and cannot resolve GPU shader times.

## Reproduction

From the Ceiling root after dependencies and Chrome are installed, run node textile/contact.mjs and node textile/calibration.mjs. Run node textile/test.mjs after compiling Solstice.html. The video encoder requires ffmpeg with libx264. Historical regeneration additionally requires the read-only V2 sibling, with node textile/origin.mjs followed by node textile/test.mjs --baseline. Run node textile/review.mjs to assemble this review using saved measurements. The baseline captures are included for comparison. Do not run simultaneous Chrome or bake jobs for controlled timing.

Solstice SHA-256 82cf3cf8f4b94f33207400ab1efcdaf9cef374172c1f17d687b84b984da029b6

Continuity SHA-256 82a936417bf221c9b848f94762af53f319dc260267e4b8c3f0e7063843e72678
