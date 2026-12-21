# RenderForge V2 independent visual checks

Run from this folder with dependencies installed in the parent via npm ci, the house built, local Chrome, Node, Python 3 and uv. The bootstrap installs pinned CPU wheels in a disposable folder. The reported LLVM initialization warning concerns JIT availability. These checks explicitly use Mitsuba 3.9.1 scalar_rgb, four workers by default, and validate finite linear output.

```sh
sh bootstrap.sh
sh calibrate.sh
node ../materials/testbed.mjs
./run.sh swatch
./run.sh development
shasum -a 256 -c holdout.sha
# Freeze only after the last change. Archive the first run before retesting.
./run.sh holdout --freeze "$(shasum -a 256 ../Solace-V2.html | cut -d' ' -f1)"
.scratch/venv/bin/python zones.py swatch development holdout
python3 audit.py
```

Use SOURCE for a separate candidate and pass the same path via --source to zones.py. Set REF_THREADS to limit the worker pool. The development command also accepts --only followed by camera IDs. A partial run writes a partial summary. Re-run the entire group for the final summary. The audit verifies material slot coverage, production camera and geometry correspondence, expected lighting and door perturbations and actual mirror draws. The first blind run on the sealed candidate is the acceptance observation. Reruns after looking are regression checks. The original lock bytes were preserved as holdout.lock, including a JSON5 leading decimal. The loader requires the canonical JSON copy to match after decimal normalization. A changed pose or hash aborts. No per-camera gains or fitted alignments.

## What is shared

Chrome loads the embedded application offline. export.mjs freezes animation, fixes door state and direct sun, takes matched raw RGBA16F and final display captures and exports triangle arrays, transforms, instancing, vertex colors, material maps, actual emitters and cameras. The snapshot records skipped draws. The hash of the binary alone excludes instance transforms and material properties. The reference cache keys include the snapshot metadata, binary hash, floating target hash, scripts, settings and independent inputs. A reused result retains its original build digest. Each replay still exports fresh scene and framebuffer data. The cache only reuses verified path outputs in place. Missing or damaged outputs trigger a fresh trace. Per-shot staging data is temporary.

Mitsuba uses the exported triangles with world-space normals and UV transforms. Source colors enter linear space once. Roughness comes from green, metalness from blue and normals use the source scale. The independent path implementation traces up to depth seven with importance-sampled lights and a sky field from the production sky and horizon coefficients. It reads no RenderForge irradiance, shadow maps, hemisphere fill, reflection cubes or planar color buffers. The linear runtime buffer enters the error calculation only. The reference display adapter repeats the runtime white balance, highlight shoulder, ACES and sRGB transform. The recorded display_adapter_MAE checks this mapping against the actual browser display on the same runtime radiance.

The translation preserves physical intent with approximations. Principled and Three.js microfacet models, tangent frames, filtering, emissive area sampling and point-light cutoffs differ. Vertex tint on textured primitives is averaged. A thin dielectric represents architectural glass. The mirror is physical smooth metal. Shader-only optical corrections, shaped sky highlights, ambient masks and contact overlays are excluded. A modified sun updates direct light in Chrome but leaves static reflection and illumination data at the authored setting. The independent renderer traces that changed sun throughout. Illumination disagreements include this intentional stress test.

## Reading the evidence

Compare *-rt.png (or *-rt-crop.png) and *-path.png. Crops are real subfilms of larger projections. No resized preview qualifies as a high-resolution path image. The *-path.json receipts record camera matrices, cumulative spp, independent seeds, display error, pre-display absolute RGB errors, practical-light clearances, wall times and memory. The *-linear.npz summaries retain 32 by 18 floating RGB grids, in channel-first order. The *-regions.json tables localize display-luma disagreements on a fixed 4 by 4 grid and center region. Error units are 8-bit display luma levels or unclipped scene-linear RGB as labeled. Each new seed batch is evaluated against the preceding cumulative estimate before it joins the running mean. Coarse and fine gates require inter-estimate MAE at most 3 and 6 display levels respectively. A failure means sampling uncertainty remains. Agreement alone cannot establish artistic quality.

## Controls

* The Three.js teapot, instanced spheres and production travertine share one physical reference under three shadow configurations. The direct-only 16 spp references were byte-identical. Display-luma error measured 10.53 at 512, 5.05 with bias at 2048 and 5.87 with a narrower shadow volume and different bias at 2048. The name benchmark denotes a configuration, not the winner.
* The initial LookForge run included hemisphere fill in only one backend. That invalid control is retained in swatch-unmatched alongside an early output filename failure. The corrected fixture uses direct-only transport in both paths. With identical geometry, the active anisotropic setting created a white stripe down the left edge of the bronze sample. The isotropic setting removed the stripe while retaining the upper highlight. See controlled/swatch-rt.png and swatch-rt.png next to their respective 49 spp references. Fine display error fell from 4.682 to 3.338 and linear error from 0.02181 to 0.00765. Both shaders and reference material changed together. This supports the fallback for this material and projection, without generalizing to every metal. The upholstery still shows faint mirrored bands. The comparison rerun used a validated checkpoint and took 2.90 seconds versus 10.58 seconds cold on this fixture.
* baseline-* files document the predecessor. Their earlier commands, paths, sampling and artistic conclusions do not describe these V2 runs.
