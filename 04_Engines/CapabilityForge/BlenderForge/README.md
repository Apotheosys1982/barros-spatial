# BlenderForge · CapabilityForge qualification 01

[Animation inventory and offline qualification](../../MotionForge/Inventory-001/README.md) · [Inspect the retargeted walk](../../MotionForge/Inventory-001/assets/Walk.html)


[Open the offline 3D comparison](BlenderForge.html) · [Technical checks](proof/summary.json) · [Editable assets](trial/) · [Recipe index](recipes.json)

**Decision.** Keep Blender as an optional local authoring tool. Use the upholstery recipe when the deliverable needs to be a compact editable model with a portable GLB. Use the other recipes for bounded studies. Keep the four shipped implementations in place. No runtime migrated.

The question measured here is how much value Blender adds to **existing** BARROS work. These are derived fixtures based on the original designs. Export sizes describe portable GLBs, not changes to any game bundle. A procedural game can build a sofa with a few lines of code.

## Findings

| Fixture | Baseline → Blender, bytes | Triangles | Added draw calls | Decision |
|---|---:|---:|---:|---|
| [Aether sofa](proof/sofa-front.jpg) | 379,264 → 86,516 | 3,912 → 3,236 | 8 → 8 | Blender cut 77.2% from the batched exchange file. Use when rounded panels and editable cushioning matter. |
| [Frontier Ground silver tabby](proof/cat-front.jpg) | 1,525,424 → 2,237,084 | 52,116 → 52,116 | 122 → 6 | Use for walk previews. Keep the live controller for gameplay. |
| [Arroyo coverlet](proof/quilt-side.jpg) | 3,268,840 → 3,257,272 | 25,984 → 25,984 | 12 → 12 | Keep the procedural textile as the default. The simulation provides a different drape. |
| [Lanternwood cottage](proof/house-front.jpg) | 194,408 → 190,732 | 2,970 → 2,970 | 20 → 20 | Stay with the current material grouping and instancing. |

The table uses the stronger Three.js material-batched comparison for both static modular assets. The viewer defaults to the expanded single-object export. Switch its left-hand menu to **Batched** to reproduce the table. The counts include the shadow pass and subtract the 105-call control. The expanded sofa added 28 calls and the expanded cottage 156. Attributing those gains exclusively to Blender would overlook the existing engine's batching.

### What changed visually

- **Upholstery.** The recipe reconstructs 14 components from the frame dimensions, rounds the edges, shapes the backs, seat crowns and arms, then joins by material. The base colors and brass trim carry over. The first 6,092-triangle attempt was excessive. The revised cushion has a softer silhouette at 3,236 triangles. The material is a flat finish, so this test says nothing about weave baking. [ScultaForge](proof/review-sofa-sculta.jpg) delivered the lightest alternative at 73,496 bytes and 2,040 triangles with 28 added draws. It reproduces the dimensions with simpler rigid panels. Its color and finish are approximate. This is the only Sculta comparison. Choose it for straightforward rigid furniture.
- **Character.** The existing anatomical mesh, expression and markings are preserved. The recipe converts articulated nodes into 20 bones with rigid vertex groups and one second of sampled motion. Across 30 samples, maximum joint position deviation from the exported walk was 0.00041 mm. [A separate live check](proof/tabby-motion.json) found **23.7 mm of torso and 79.7 mm of tail motion absent from both GLBs**. The controller deforms vertices directly. These omissions require separately qualified morphs or a runtime deformation path. No new anatomical rig, IK or full animation library is claimed.
- **Textile.** The [10-step simulation](trial/quilt.json) holds the stitched top while the lower fabric relaxes against a rounded mattress collider. Four cords and the returning hem follow nearby vertices. The corners draw inward, 4,470 surface vertices move over 1 mm, and maximum travel is 144 mm. The initial 18-step test moved a corner 276 mm. All three image payloads match the input, including the normal and packed maps. Both sides use Arroyo's atlas tier. The specimen excludes the underlayer and pillows. The complete bed, seam penetration and self-contact still need inspection. This measures relaxation of a pre-shaped surface.
- **Architecture.** The editable cottage preserves 78 pieces. Its export groups them into ten materials. Blender initially [blurred the pixel textures](proof/attempt1/house-front.jpg). The recipe restores the source sampler after export. All ten embedded images match and pixel edges return. The comparison isolates one module with vertex tint and standard material conversion. Original instancing, lighting animation, glow sprites and cutaway behavior stay in the host. Static grouping cannot replace those services.

### How to read the measurements

| Fixture | Source build + GLB export, ms | Additional Blender processing, ms, two runs |
|---|---:|---:|
| Sofa, batched | 13.4 | 260.4 / 177.4 |
| Tabby | 48.7 | 277.1 / 254.7 |
| Coverlet | 79.3 | 837.6 / 835.8 |
| Cottage, batched | 22.8 | 101.2 / 93.0 |

Baseline timings cover construction and serialization inside a warm browser after material preparation. Blender uses the expanded exports as inputs, including the 11.5 ms sofa and 21.2 ms cottage. Blender timings include import, recipe, editable save and GLB export, excluding app launch. Each batch ran in one fresh background process with four threads. Whole runs including startup were 2.30 and 1.73 seconds with 325 and 324 MB peak process RSS. Sculta reported 30.54 ms of evaluation, 0.15 seconds including CLI startup and export in the first run. These clocks do not cover artistic labor, original authoring, setup or debugging. No per-task credit meter was available. **Production-time and credit savings remain unknown.**

[Lanternwood samples](proof/runtime.json) used offline Chrome 159 on an Apple A18 Pro Mac with 8 GiB, 1280 × 720, two orders of 12 cases, 20 warmup frames and 90 measured intervals per case per order. We froze gameplay and rendered the same in-engine village view with one inserted fixture and fixed time steps. Added draws include shadows. Full-scene averages were approximately 60 FPS, with 16.7–16.8 ms p95 intervals. These are short display-limited samples. They establish no sustained speedup, mobile result or GPU timing. [Aether](proof/aether.json) also rendered the three furniture variants at 720p, 60 measured intervals each, with matching added calls. The test used a separate staging position and direct rendering. After bypassing the compositor, stale depth caused [bands](proof/no-clear/aether-trial-sofa.jpg). Explicitly clearing restored the [correct image](proof/aether-trial-sofa.jpg). Neither test writes back to the host.

All four editable files and GLBs [reopen](proof/reopen.json) without missing texture references. Both Blender exports match byte for byte for the cat, cottage and textile. Sofa indices and geometry matched with UV variation up to 1.79e-7, inside the 1e-6 comparison tolerance. The source GLBs and Sculta repeated exactly. The review page loads offline and supports synchronized orbit, zoom and animation. Its narrow layout was checked by viewport emulation. The visual observations are the implementing agent's review. Independent artistic review and operator acceptance remain open.

## Reproduce in a separate copy

Use the BARROS repository layout. The offline viewer needs only a WebGL2 browser. The extracted base GLBs and Blender recipes can also run separately. Preserve this evidence directory when rerunning.

1. From this directory run `shasum -a 256 -c inputs.sha256` to check the source snapshot. For regeneration use the sibling locked Three.js 0.187.0, esbuild, Playwright Core, Chrome, and ScultaForge CLI 0.4.7. Frontier-Party shares WorldForge's dependencies.
2. The local executable is `local/Blender.app/Contents/MacOS/Blender`. On another arm64 Mac, after authorizing the download, `./acquire.sh` checks the [official release](https://download.blender.org/release/Blender4.5/), fixed SHA-256, Apple signing identity and disk image. It copies into this directory only. No MCP bridge, listener, global package or production dependency is required. The app and disk image stay outside the portable study. Use local trusted scripts only.
3. To run one recipe with the included samples, use `mkdir -p scratch` then `./blend.sh recipes/qualify.py scratch sofa`. Substitute cat, quilt or house. Keep the file names and semantic parts required by [recipes.json](recipes.json). For cloth, rerun the script to change simulation settings. The .blend holds the settled result.
4. To repeat the entire comparison in a disposable copy, run `node baseline.mjs`, `node baseline.mjs packed`, `./run.sh trial`, `./run.sh rerun`, `./blend.sh recipes/reopen.py`, `node inspect.mjs`, `node live-check.mjs`, `node aether.mjs`, `node benchmark.mjs`, `python3 report.py`, `node package.mjs`, and `node check-view.mjs` in order. The integration fixtures compile to local/ and share one Three.js import per host. The reference shots and logs in proof/ include failed trials.
5. Preserve the current sources and dependency locks as rollback. Removing this isolated study does not change any game. Check asset rights, upstream notices and BARROS release approval before external distribution. The viewer carries Three.js's notice. No third-party reference image was incorporated.

**Limits.** Local candidate only. No production migration, physical phone test, independent visual approval, general-purpose animal reconstruction, fabric-from-pattern workflow, material baking, directional sprite or PerceptualForge depth pipeline has been qualified.
