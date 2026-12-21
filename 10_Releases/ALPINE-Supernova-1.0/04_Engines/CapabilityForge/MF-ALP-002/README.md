# ALPINE • Descent — Supernova

MF-ALP-002 · MeshForge V0.2 component study · Private operator review

Open **lab/ALPINE.html** directly in Chrome with WebGL2 enabled. The file contains all four riders, scene and controls. It runs without a server, login or Blender. **Review.html** links the evidence and source references. Keep that page beside the included folders. The title uses the earlier gameplay concept. The practice lane is intentionally sparse.

## Ride or inspect

Choose D for the new assembly, A for the procedural original, B for TripoSR or C for the previous Studio rider adapted to the same rig. Select **Inspect 3D rider** and drag to orbit. Try Turn and Tuck, then Deck view. D's menu isolates materials, with paired items shown together. Choose Back to change the rider. Ride settings switches the surface, light, motion, sound and telemetry. Use **Play motion test** for the same sequence on each rider. A steering, jump or brake input takes control immediately. Free ride and Gate run use the same movement system.

| Control | Action |
| --- | --- |
| A / D, ← / →, or horizontal drag | Steer relative to the descent |
| W / ↑ | Tuck |
| S / ↓ | Brake |
| Space | Load, jump and land |
| Esc | Pause, resume or exit inspection |
| R | Restart active run |

## Assets and authority

* sources contains four unmodified supplied files. A and B retain the original phone interface. crops contains isolated views. Assets.json links all outputs and jobs. manifest.json is the locked preflight inventory. authority.md identifies which sheet governs each use. Source images were cropped without generative editing. Only the four isolated anatomy views and seven isolated gear crops were used as Studio inputs. No palm, sheet, board or interface was uploaded for these jobs.
* archive contains eight as-downloaded Studio GLBs. Preserve the original compressed data. Open them with a Meshopt-aware reader or decode to disposable copies. inspection contains 32 Blender captures and import data. The filenames front, side, rear and other identify the camera sweep at 90°, 180°, 270° and 360° in the Tripo coordinate frame. They do not imply that the subject was facing the camera.
* components holds the reduced, unposed assets plus the curved, textured snowboard. inputs contains the preserved Blender control rig, TripoSR control and the decoded earlier Studio remesh. A through D runtime controls live in lab/control. The earlier V0.4 work remains in its own directory. This V0.2 label follows the new work order and does not roll back that project.
* Open masters/Supernova.blend in Blender 4.5.18 LTS. Use material preview, select MotionTargets and play frames 1–481. Timeline markers identify 19 motion landmarks. The animation is one continuous action named ReversalCompressionJumpBrake. In the Outliner, the fitted body is deliberately hidden. Isolate it before unhiding to inspect skinning. The separate garments and rigid gear share one armature. Image datablocks prefixed Source_ retain the embedded full-resolution maps with fake users. The actively assigned materials use reduced maps. The high-poly source meshes are separate to fit the host memory budget.
* masters/Supernova-Motion.glb is the animated exchange file. lab/control/D.glb contains the same skinned mesh for runtime control without baked tracks. masters/Snowboard.glb is the standalone board. The lab driving logic is in lab/src/state.js with a 120 Hz step. kinematics.js solves the limb targets, athlete.js drives the skeleton, view.js follows the trajectory and renderforge.js handles display. The body is posed in metres with Z up and +Y downhill before conversion to glTF Y up. The origin follows board contact. A positive turn is right in the downhill camera.
* Read ART.md for unresolved defects, Performance.md for the controlled run, proof/credits.json for entitlement, scope.json for requirements and BLACKBOX.json for the technical receipt. Evidence is local. No external publication or artistic acceptance has occurred.

## Reproduce offline

Use a scratch copy. Rebuilds write outputs in place. No new credits or API calls are needed. Do not invoke queue.py, jobs.py or session.py for playback, verification or rebuild. Upload grants, OAuth state and download URLs are excluded.

1. With the supplied HTML, no installation is necessary. For development use Node 22, the lab/package-lock.json versions, Chrome, FFmpeg, Python 3.11+ and Blender 4.5.18 LTS. On the original host the node_modules symlink uses ALPINE's installed dependencies. For another checkout, run `npm ci --prefix lab` once and link the package root's node_modules to lab/node_modules. Set BLENDER to the absolute Blender executable if the BlenderForge installation is absent. The Mac harness uses pmset and sysctl.
2. Run `bash src/offline.sh` from this folder to rebuild D and the HTML from preserved reduced parts, deck UV print, base rig and source maps. This also reopens Blender and checks movement and exchange. Blender scene IDs, compression and image ordering can vary. Compare topology, bounds, maps, timing and motion tolerances rather than expecting identical GLB bytes. Run `cd lab && npm test` for steering, keyboard/touch, remount and recovery.
3. Optional full reconstruction replay from local master files uses Sharp 0.35.6, available through CapabilityForge/EI or a local package install. Create local/decoded, local/logs and local/small. Run `node src/decode.mjs helmet`, `src/blender inspect local/decoded/helmet.glb 90` and `bash src/reduce.sh helmet` for an example. Process one master at a time. Check all four views before replacing a reduced part. Use the correct key from proof/credits.json. In a scratch copy use `node src/previous.cjs && node src/crops.cjs && node src/print.cjs` for the original crops and print. src/baseline.py documents the C conversion from inputs/previous.glb.
4. Run `bash src/test.sh` after setting up local/small. It captures browser evidence and records the gate run. Run `(cd lab && node tools/quartet.mjs)` for matched replays. Run `src/blender contact` for the marker-based gear test and `node src/contact.cjs` for the two comparison sheets. For a clean sustained run close other heavy processes and run `python3 src/benchmark.py 905` followed by `python3 src/performance.py`. Archive earlier measurements before rerunning.
5. Run `python3 knowledge/scope.py scope.json` for the packaged scope. Review any changes to pinned evidence before recording a new receipt. In the BARROS repository use the root scope command with its current pointer. Additional fit work should fork a new directory and retain this evidence. The repository skill is copied under knowledge/meshforge-athlete.

## Authority boundaries

The transfer method uses anatomical landmarks, welded UV seams, smoothed vertex weights, topology-based sleeve assignment, overlap at garment joints and rigid binding/helmet anchors. Each additional body shape requires a new fit. This case demonstrates reusable steps, with no general-purpose automated tailoring or gameplay release claim. There is no requirement for paid tools in the browser. MeshForge preserves inputs, BlenderForge produces assets and RenderForge presents the interactive specimen. PerceptualForge can compare other representations separately. No full mountain work is included.
