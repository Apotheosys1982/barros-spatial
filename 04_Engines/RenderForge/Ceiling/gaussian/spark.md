# Spark 2.4.0 in the Solstice orchard

**Result.** Spark rendered the reconstructed trees into the existing offline HDR scene after a shader registration workaround. Keep the native grove for this build. The static Spark adapter expands every tree into a world-space array, freezes the sunlight at conversion time and adds a sizeable library. This test establishes compatibility at one development camera. It gives no evidence about sustained speed, motion stability, relighting, streaming, mirror views or visual superiority.

[Native Gaussian](proof/spark-native.png) · [Spark](proof/spark-candidate.png) · [Grove disabled](proof/spark-off.png) · [Measurements and hashes](proof/spark.json) · [Harness](spark.mjs)

## Matched capture

Chrome 159.0.8154.108 used WebGL2 on ANGLE Metal, Apple A18 Pro. The framebuffer was 960 × 540. The camera was at (0.3, 1.4, 4.8) looking at (0, 2.2, 15), with 43° vertical field of view. The native and disabled controls match the existing orchard Gaussian and off PNGs byte for byte.

| Measurement | Result |
|---|---:|
| Native pixels changed from disabled | 92,316 |
| Spark pixels changed from disabled | 92,306 |
| Changed by both / changed by either | 92,154 / 92,468 |
| Intersection over union | 99.66% |
| Spark vs native mean absolute RGB difference over that union | 2.999 / 255 |
| Spark vs native mean absolute RGB difference over whole frame | 0.536 / 255 |
| Spark vs disabled changed pixels in fence rows 330–449 | 271 |
| Spark vs disabled changed pixels in opaque rows 450–539 | 0 |
| WebGL error code after capture | 0 |

A changed pixel has a mean absolute RGB difference greater than two display code values. The union focuses the comparison on the trees, excluding most unchanged scenery. The opaque band was identical even before thresholding. The fence has gaps. The two renders agree closely on placement while varying in leaf shading and overlap. Neither image supplies ground truth.

## What ran

The offline browser helper froze the production scene. The harness captured native Gaussian and disabled controls and verified the windbreak group was empty. It then injected a transient esbuild bundle into the same page. No HTTP or HTTPS requests were observed during the probe. The finished HTML and dependencies remain unchanged.

A direct injection failed with `Can not resolve #include <splatDefines>`. Spark registered its GLSL chunk in the injected Three.js copy, while the precompiled host renderer used a separate shader registry. The test expands that include from Spark's own registry in the injected shader materials before compilation. It restores the hook during cleanup. The run recorded three expansions and a duplicate Three.js warning. An integrated build should share a single Three.js instance and be retested without this bridge.

The harness decoded all 7,079 cells of `crown.json` at each of the 32 `orchard()` placements. It applied scale, yaw, position, inverse-transpose normals and the native tint and sunlight calculation. It converted the result to sRGB for Spark's packed input and verified linear output was enabled for the HDR target. No cell exceeded 1.0 linear RGB before packing. The ellipsoids have equal horizontal radii and vertical width scaled by 0.60 before instance scaling. Opacity is 0.77, cutoff 0.029 and support 2.65 standard deviations. Spark used depth sorting, zero added blur and one explicit update with LOD and fetching disabled. The Spark counter reported 226,528 active splats, which includes offscreen trees.

The Spark packed CPU array occupied 3,637,248 bytes including padding. The native geometry buffers occupied 495,950 bytes across shared ordering sectors. These figures describe different allocations. Neither includes total GPU or process memory, sorting scratch, workers or render targets. A separate minified esbuild entry exposing SparkRenderer and SplatMesh with Three.js external measured 2,701,673 bytes, or 945,403 bytes gzipped. That excludes the conversion adapter and tree data. Production file size did not change.

## Reproduction

From the Ceiling root, use the existing locked dependencies including Three.js 0.187.0 and esbuild 0.28.2, Node 22.22.3 and local Chrome. Use the Solstice.html SHA-256 recorded in the report. The harness checks the full digest before launching Chrome.

Stage the local npm archive for `@sparkjsdev/spark` 2.4.0 as `.candidate/spark.tgz`. Its SHA-256 in this run was `1d566126a4cd13400d3f2f4bc0dd79fca75224b25d1dbb4b465d2c16bc7798e7`. For a fresh staging directory, unpack the archive's package contents as follows. Skip extraction if `.candidate/spark/package.json`, `.candidate/spark/LICENSE` and `.candidate/spark/dist/spark.module.js` are already staged.

```sh
mkdir -p .candidate/spark
tar -xzf .candidate/spark.tgz -C .candidate/spark --strip-components=1
node gaussian/spark.mjs
```

The probe writes only the three spark-prefixed PNGs and the JSON report under `gaussian/proof/`. Different browsers and GPUs can yield different pixel values. No Spark code is bundled in the proof files. The staged package is MIT licensed, copyright © 2025 WORLD LABS TECHNOLOGIES, INC. Preserve the copyright and permission notice in `.candidate/spark/LICENSE` with any distributed copy or substantial portion of Spark.
