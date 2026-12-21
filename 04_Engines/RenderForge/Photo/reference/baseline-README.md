# Solace | Independent rendering checkpoint

Run from the Solace folder with the pinned parent Node dependencies, Google Chrome, Python 3.12 and uv. The viewer has no dependency on this folder or on Python.

```sh
./reference/bootstrap.sh
./reference/calibrate.sh
./reference/run.sh street living bath
```

The bootstrap installs binary wheels in an isolated temporary environment. Set REF_HOME to a fresh path to override /tmp/solace9-ref. After bootstrap, execution uses the local files only. Set WIDTH, HEIGHT (same 16:9 ratio), SPP (a square number for stratification) and REF_THREADS to adjust resolution, samples and CPU workload. To reuse a snapshot, run `"$REF_HOME/venv/bin/python" reference/trace.py living --spp 64 --suffix more` with that variable set. Full geometry is regenerated on each run of run.sh. The four-byte aligned temporary binary stores native little-endian float32 vertex streams, uint32 indices and byte maps. The metadata in snapshot.json identifies offsets in bytes, counts in elements, the complete build digest and binary digest. The renderer refuses to load a mismatched binary. Render outputs and measurements are placed next to this README.

## Renderer choice

[Official Mitsuba source and BSD 3-Clause license](https://github.com/mitsuba-renderer/mitsuba3/blob/v3.9.1/LICENSE) and [3.9.1 distribution](https://pypi.org/project/mitsuba/3.9.1/) were checked for the CPU reference. See req.txt for exact wheel versions. The local ARM64 environment occupied about 202 MiB. No runtime redistribution. Dr.Jit emitted an LLVM initialization warning on the test host, which did not prevent the chosen scalar_rgb variant from executing. The independent integrator is Mitsuba volpath with no participating medium in this scene. Its ray intersections, visibility tests, BSDF sampling, direct illumination and multiple scattering use no WebGL radiance, baked textures, probes, screen-space AO, reflection captures or image overlays. The calibration uses the upstream [Three.js teapot](https://github.com/mrdoob/three.js/blob/r187/examples/jsm/geometries/TeapotGeometry.js) from the installed dependency, the production materials and the same HDR presentation as the walkthrough.

## Input and translation boundaries

* Chrome runs offline. export.mjs freezes the actual viewer, places the production camera at the named transform and records the native drawing buffer. It exports visible indexed and unindexed triangles, material groups, instance matrices, linear tints, UVs, normals and material data after runtime assembly. Scene units are metres, Y up. For Mitsuba the camera X and Z axes are reversed. Vertical FOV, near/far, aspect and exposure are preserved. The renderer independently implements the same RGB balance, high-end compression, ACES curve and sRGB output for display comparison.
* Base maps are decoded from sRGB where tagged. Roughness G, metallic B and normals are data. Texture repeat, mirror, vertical flip and the per-map UV matrix are applied. The reference omits the packed AO approximation and computes occlusion by tracing. Exact filtering, sheen, normal tangent frames, environment BRDF and anisotropic lobes can differ. Vertex and instance tint are interpolated on plain meshes. Combined tint and image maps use mean tint for that material.
* Glass uses the production IOR with thin dielectric transport in place of Three.js transparent layering. The envmap uses the ambient sky coefficients from bake.cpp, independently integrated. Camera-visible sky can differ from the art-directed display sky. Authored area emission, directional illumination and point lights use exported radiometry. Point lights have inverse-square falloff without Three's artificial range cutoff. Their geometry can occlude them, unlike unshadowed local fills. Hemisphere and ambient hacks are excluded. Shadow-only unlit overlay cards are omitted.
* These are finite-sample lighting diagnostics. Residual Monte Carlo noise, particularly indoors or in glazing, limits fine-grained pixel comparisons. A 32 × 18 reduced image mean absolute difference of display luma in byte levels summarizes broad tone differences. It cannot separate cause or certify quality. ref.json records native reference dimensions, per-view times, process peak RSS in bytes on macOS and sampled practical clearances along +X, +Y, +Z, −X, −Y, −Z.

## Calibration and correction

The three WebGL trials use the same textured teapot, floor, instanced spheres and sun. The independent depth-two direct-light images at 640 × 360, 16 samples are byte-identical across the three trials. calibrate.sh checks this before keeping one shared calibration-benchmark.png. The default 512 shadow map shows self-shadow speckle across the lit floor. Mean absolute luma error is 10.01 levels. The 2048 trial at normal bias .006 and bias −.00015 reduces the error to 4.69, but the sphere shadow visibly separates. Tightening the frustum to 5–17 m and lowering normal bias to .002 and depth bias to −.000069 restores contact at 5.68 levels. These frustum limits are specific to this fixture. The production sun must span the complete home. Read calibration-default.png, calibration-bias.png and calibration-rt.png against the independent render before selecting shadow settings.

## Refresh against a newer build

After a UI or presentation-only change, run `/tmp/solace9-ref/venv/bin/python reference/recheck.py` or equivalent with your REF_HOME. This launches Chrome again and compares the exported inputs, including all floating-point camera transforms, lights, geometry bytes, material metadata and texture pixels, to the reference snapshot. Any input mismatch requires retracing. Check rechecked.json for both build hashes, physical parity and per-view pixel parity. The original realtime images remain attached to the original build. For any pixel differences, the new images use the suffix -latest.png. The verifier cannot automatically detect a changed artistic criterion or decide which lighting solution is preferable.

## Production findings

Run `./reference/run.sh street living bath` after compilation to regenerate all three pairs. The baseline checkpoint starts with 43a8047c and uses the completed 160-sample runtime field. Each independent image uses 49 stratified samples per pixel at 640 × 360, depth seven, seed 92. Production export included 535,274 triangles across 131 draw groups and 91 material records, including glazing, 45 byte maps and instanced planting. The camera sky mesh alone was replaced with the physical incident environment. The runtime field uses a restricted diffuse subset, which explains the different triangle counts in proof/geometry.json. Camera matrices and framebuffer sizes are available in snapshot.json. The temporary stream is 87,081,704 bytes. Reference setup took 3.21 s, the three shots took 21.58, 32.57 and 30.87 s and peak process RSS was about 717 MiB. These are asynchronous CPU development costs on the test host.

| Matched shot | Initial realtime mean | Independent mean | Initial 32 × 18 error | Diagnosis |
|---|---:|---:|---:|---|
| Street | 133.60 | 116.32 | 20.10 | The walk and right glass agreed within a level. Shaded wood and the canopy were much brighter in the viewer. Target the reveal locally. |
| Living | 73.39 | 61.97 | 15.67 | The brightest error was on the ceiling above the pendant, where an unshadowed point emitter shone through the opaque modeled diffuser. |
| Bath | 119.93 | 129.78 | 14.25 | Oak faces were within two levels. The reflected view was of an unrelated wall in the shared room probe. The path calculation showed the opposite opening. |

The recommendation to move the pendant light from inside the opaque diffuser to y=1.81 m was applied before the full bake. A +Y ray from it first intersects the diffuser at 14 mm and a downward ray travels 923 mm. Inputs match across the two rendering paths, with the explicit translation differences above. The roofline, cabinetry and sunlit floor pattern align across views. The concentration of errors in shaded regions, the uneven direction of differences and the localized mirror fault rule out using a single exposure multiplier as a comprehensive correction. The scene contains real transmission and emitter-visibility differences. Tone mapping noisy samples can also darken the path result locally. This comparison measures a visual discrepancy without assigning all of it to a particular graphics subsystem.

## Intermediate controlled comparison · 70eec338

Recheck re-exported the finished viewer offline. All exported physical inputs matched 43a8047c, including complete triangles and maps, cameras, light definitions and material parameters. This permits a fixed Mitsuba reference across corrections to the realtime shaders, probes and presentation. For this historical pass see ../proof/pass3/*latest.png. Use the three **-latest.png** images here for the current build, **-rt.png** for the first baked pass and **-ref.png** for the independent path. See rechecked.json for full hashes and zones.json for pixel rectangles. The intermediate c512943c assessment is in art-review.md, zones-pass2.json and ../proof/pass2.

| Region | Initial runtime | Pass two | Final runtime | Mitsuba |
|---|---:|---:|---:|---:|
| Street door | 120.18 | 39.43 | 70.43 | 69.54 |
| Front walk | 207.23 | 207.23 | 207.23 | 208.15 |
| Bedroom glass | 117.13 | 129.07 | 129.07 | 117.19 |
| Pendant ceiling | 177.86 | 86.92 | 86.92 | 76.07 |
| Upholstery | 47.51 | 51.28 | 51.28 | 54.64 |
| Mirror | 128.43 | 103.19 | 103.19 | 93.89 |
| Shower | 62.50 | 52.24 | 52.24 | 70.24 |

Local sky attenuation in the portal first suppressed too much of the wood. The revised .575 factor restored legible grain and handle contrast while leaving the path unchanged. The pendant diffuser's analytic shadow removed an overbright ceiling patch and retained the table pool. The separate washroom probe now resolves the opening opposite the vanity. The reflection still looks too blurred, and the shower behind the glass is darker than the independent view. The street canopy and sunlit rug remain brighter in the viewer. Whole-frame low-frequency error moved from 20.10 to 19.48 on the approach and from 15.67 to 10.57 in the living room. Bath error **increased** from 14.25 to 15.66 despite the improved mirror. Absolute differences at this sample count carry Monte Carlo noise. These tests establish specific corrections and unresolved differences, without certifying photorealism.

## Shipping comparison · b211997d

Rechecked against the same independent integration. The three historical passes above remain useful because the mirror correction improved the reflected view while the shower darkened. The final pane shader selects between the washroom and garden captures in world space, respecting the shared optical material. A bounded washroom probe contribution on the wet side supplements coarse irradiance. A sky-visibility term attenuates indirect fill around the eave screen and through dense foliage. These are local approximations, not an additional unbiased path solve. See proof/pass4 in the project for the preceding alternative.

| Sample | First baked | Final | Independent |
|---|---:|---:|---:|
| Door | 120.18 | 70.22 | 69.54 |
| Screen | 162.62 | 143.18 | 134.80 |
| Bedroom glass | 117.13 | 119.07 | 117.19 |
| Canopy | 85.19 | 37.18 | 41.90 |
| Ceiling | 177.86 | 86.91 | 76.07 |
| Mirror | 128.43 | 103.09 | 93.89 |
| Shower | 62.50 | 72.65 | 70.24 |

The absolute low-frequency difference at 32 × 18 moved from 20.10 to 14.98 on the street, 15.67 to 9.79 in the lounge and 14.25 to 14.85 in the bathroom. The whole bath still scores slightly worse despite better localized mirror and shower agreement. Pixel luma is a diagnostic, not an aesthetic score. The three crops were used for look development and are not held-out tests.
