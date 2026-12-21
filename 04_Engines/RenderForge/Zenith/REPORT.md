# Aether Observatory • Zenith 07
Local RF-SCOPE-007 technical review. All ten visual decisions remain open. Start with Review.html for the matched images, or Aether.html for the working scene.

## What changed

| Key | Asset | Implementation and limits |
| --- | --- | --- |
| 1 | Meridian sofa | Preserved geometry and original studio evidence. The rebuilt lounge changes shadows and reflected surroundings. Sun still suppresses detail in the cream fabric. |
| 2 | Arc lounge chairs | A pair of sculpted frames, hanging leather, bolsters, seam cords, pinned rails and returned straps. The two seats have similar tension. |
| 3 | Cairn coffee table | Three turned feet and collars, double-edged figured stone with a returning vein. Slight stretch at the extreme rim. |
| 4 | Fireplace | Bookmatched slab, stepped opening, graded brass trim, intersecting stacked fuel and ember fragments. Animated fire uses two shader layers, visibly planar at grazing angles. |
| 5 | Bookshelves | Two different arrangements of archive drawers, striated paper, spines and an armillary. Storage fronts are fixed. |
| 6 | Telescope | Moving fork, ivory barrel, service cables, bearings, eyepiece and finder. Three tracked elevations verified. |
| 7 | Observatory console | New shell, separate pedestal feet, twin screens, updated encoder, captioned controls and altitude readout. C drives the mechanism. The physical buttons are scenery. |
| 8 | Pendant lights | Four suspended fixtures with spun reflectors and graduated diffusers. See shades and unlit for diagnostic states. |
| 9 | Glazing | Four window runs, gasket and bolt assemblies, tension rods, clamp arms and head trusses. Door travel preserved. |
| 0 | Interior walls | Full-width constellation wall, fluted piers, layered trim, textile insets, brass lines and field stars. The west wall is faced by the archive and hearth. The bed remains visually simple. |

The nine replacement classes come from 27 directions on four original sheets. See design for prompts, source art, independent agent decisions and construction reconciliations. Each new class has three 1800 × 1200 captures. Five evidence gates per asset are locked. The sixth remains open to the operator. See standalone.md and the individual QA records for corrections. No independent human review is implied. Mesh checks recorded finite positions, normals and UVs and no zero-area faces across the nine representatives. These checks do not certify arbitrary overlap or hidden seams.

## Lighting and material evidence

* The rebuilt C++ BVH received 477,165 exported opaque triangles and 11 sources. The production pass took 119.66 seconds with 768 paths per lightmap texel, 384 per directional probe lobe and up to five diffuse bounces. The selected 282-texel replay reproduced the production bytes. Five planar charts cover floor, rug, ceiling and the fireplace. Directional lobes at 1,920 positions serve curved or offset lounge surfaces. The implementation stores linear incident radiance divided according to the Lambertian convention. GLSL samples the packed half-float texture in the running scene. The bake covers the lounge and uses average diffuse albedo, with fixed light and static occluders. It excludes transparent glazing, distant terrain and the animated fire shader. Other rooms rely on direct and environment light. Dynamic time remains frozen.
* With exposure at 1.08, 26.09% of pixels in the 1920 × 1080 front view changed by at least five code values in one channel when diffuse bounce was enabled. Average luma rose just 1.38 levels on the eight-bit output. This is a subtle contribution. The visible transformation is mainly silhouette, finish, changed light shapes and construction detail. The 16-offset offline reference is a sampling comparison on the same geometry, materials and bake. It is not a separate unbiased solution.
* Room, east glazing and instrument captures use three static local HDR probes. Box projection approximates parallax. Glass uses Fresnel-weighted transparency. There is no dynamic ray-traced reflection or accurate glass refraction. Some shared fittings use common reflection assignments. The two exterior toggles in evidence/reflections.json mute the glazing's reflected environment. The table test isolates its surface maps and changes roughness. Remaining direct shading and specular glints are expected.
* Independent staging feedback is in evidence/independent.md. The subsequent pass strengthened the instrument and glass reflection response, widened camera 6 and added a linear highlight shoulder ahead of ACES and the single sRGB output. In the reverse JPEG the count of pixels with all three channels at 250 or above fell from 1,475 to zero. See evidence/first and exposure.json. Bright flames still lose detail. Shadowed controls, flat bedding folds, distant terrain and glass at shallow approach angles remain visible weaknesses. This is a local review candidate.

## Performance and reproducibility

Chrome via ANGLE Metal on Apple A18 Pro, 8 GiB unified memory. At 1280 × 720 the same 400-frame route averaged 30.00 FPS in Meridian and 30.00 in Zenith, with p95 frame times of 35.1 and 35.6 ms. The route reported 229 geometries, 64 textures and approximately 322 MB of browser heap. That browser estimate excludes GPU residency and is not total process memory. The system used swap. All five framebuffer checks include native device scale, an RGBA16F target matching the drawing buffer, 4× MSAA and zero GL errors. The double-density 1280 × 720 CSS viewport rendered at 2560 × 1440. The 4K image is an inspection view.

| Native pixels | Synchronous frames/s | p95 ms |
| --- | ---: | ---: |
| 1280 × 720 | 40.1 | 27.4 |
| 1920 × 1080 | 28.8 | 36.9 |
| 2560 × 1440 | 20.2 | 56.0 |
| 3840 × 2160 | 11.5 | 94.0 |

The synchronous test forces a pixel readback on a moving lounge view, unlike the frame-paced route. The offline playable is 31,427,662 bytes. Verified SHA-256 is 8e10223097cecb56d965e11a5225b4cddfdd0a42349cc08beb1c6e81478efab3. Clean extraction, cached dependency install and compilation reproduced it. The preserved Meridian hashes passed. Walking, closed door collision, terrace crossing, telescope clearance, camera return, controls, offline startup and all ten views were exercised. Chrome logged audio autoplay warnings before user input. No listening test is claimed. Walk.mp4 is fixed-step movement evidence only. The visual comparisons use actual matched cameras across the builds.
