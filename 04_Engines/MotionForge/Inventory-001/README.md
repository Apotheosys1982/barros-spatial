# MotionForge · Animation inventory

**EI-MOTION-001 · 20 December 2026 · Local qualification**

[Open the walk study](assets/Walk.html) · [Editable result](assets/Retarget.blend) · [Baked GLB](assets/Walk.glb) · [Rigify test scene](assets/Control.blend) · [Operation inventory](../../CapabilityForge/EI/animation-inventory.json)

The walk study works from disk in a WebGL2 browser. Pause, drag the timeline, orbit the mannequin, toggle the skeleton or cycle through full, half and quarter speed. The clip uses the second Quaternius mannequin. ALPINE has no dependency on this lab.

## Decide before acquiring

Start in EngineeringIntelligenceForge. Run `python3 inventory.py retarget` from [EI](../../CapabilityForge/EI/README.md). Search related operations and read the corresponding receipts. Check installed features and connected tool inputs before adding a service or writing another subsystem. Record the operation, version, access path, actual test, cost, limitation and unmet need. Rerun relevant tests when versions, terms, input rigs or output requirements change.

For a compatible mannequin walk, reuse the offline route. For a new human control rig, test Rigify weights on the intended body before choosing a cloud route. An existing custom rig needs a new bone map and rest-pose check. A future Tripo pilot would test an owned neutral whole model, its skin weights and one known motion against the same deformation and ground-contact criteria. No such job ran here. No subscriptions or ALPINE changes.

## Live Tripo Studio check

[OAuth tool snapshot](proof/tripo.json) · [Preset IDs](proof/presets.json) · [Cost record](proof/cost.json) · [Studio MCP guide](https://www.tripo3d.ai/product-doc/studio/mcp/mcp-guide)

The connection exposed 40 tools. Three read-only preset pages returned 106 distinct motion IDs. Of these, 101 are biped presets. The catalog includes box_01, box_02 and box_03. Names alone do not establish how those clips look. One preset each appeared for aquatic, serpentine, octopod, hexapod and quadruped topologies. Personal motion list and read tools were present. No personal assets were fetched.

| Operation | MCP access | Reference credits |
| --- | --- | --- |
| Rig an owned successful unrigged whole model | tripo_rig_model, eight topology options. Rig conventions include Tripo, Mixamo, ActorCore, Unity, Unreal and VRM. No separate weight-paint control appeared. | 20 for rigging/animation |
| Create a motion | tripo_text_to_motion, 1–5 ordered segments of 1–10 seconds | 20, billing unit unspecified |
| Apply existing motion | tripo_retarget_model, preset or user-generated motion ID on a rigged asset | 10 per task |
| Bake attached motion for delivery | tripo_export_model, animated GLB, FBX or USDZ | 0 for own-model export, plan limits apply |

The signed-in Studio header showed 1,500. No account quote, balance or allowance tool appeared in the inspected MCP catalog. The installed Studio skill 0.1.16 supplied the reference rates in `references/credit-rules.md`. Check Studio before paid work. Rig target choice and file export are separate operations. Use exact motion IDs and preserve the original task key for recovery. Avoid duplicating an uncertain submission. There were zero paid jobs, uploads or charges initiated by this study. Rigging quality, automatic weight quality, generated motion, paid retargeting and export entitlements remain untested on Tripo.

## Local results

| Study | Observed scope | Boundary |
| --- | --- | --- |
| [Rigify](proof/rigify.json) | BlenderForge 4.5.18 LTS bundled Rigify. Enabled it in a private profile. Generated 706 bones including 160 deform bones. Automatic weights covered 362 of 362 test vertices. Rotating the chest moved the surface up to 52.95 mm. | Torso-sized weight fixture. No full-character weight review. |
| [Native features](proof/native.json) | A half-strength shape key moved one vertex 0.1 m. Geometry Nodes added 0.3 m. A vertex group retained 0.75 weight. Two NLA strips replayed the keyed trajectory. Motion path held 21 points. A free cloth grid fell 0.120 m over six sampled frames. | Manual painting, complex layer mixing, environment generation and fitted clothing need their own tests. |
| [Quaternius](proof/libraries.json) | Both CC0 Standard GLBs imported. Each has 43 entries. There are 85 distinct names including one shared A_TPose. The root-motion variants repeat the same names. | No per-clip artistic review or FBX playback test. |
| [Rokoko](proof/retarget.json) | Offline 1.4.4 operators mapped 52 bones from library 1 Walk_Loop to library 2 Mannequin_F. Blender baked 33 frames at 24 fps. | Related 65-bone rigs. This does not establish transfer to an arbitrary rig or to Rigify. |
| [Independent playback](proof/playback.json) | Three.js r187 sampled both skinned meshes over 33 times, checking 27,020 exported vertices for finite positions and actual motion. Chrome displayed the 1.33 s loop and its skeleton. | Mesh minimum Y ranged from −13.36 to +2.99 mm. Resolve ground contact before close-up use. No sustained FPS or artistic acceptance claim. |

On the 8 GiB Apple Silicon host, one headless Rigify process took 8.32 seconds and reached 220,495,872 bytes maximum RSS. The retarget, export and second pack import process took 3.20 seconds and reached 492,257,280 bytes maximum RSS. [System memory samples](proof/pressure.txt) show stable swap use over that short run. These are single process observations. No comparative savings established.

## Reproduce safely

Run from this directory with the existing BlenderForge app. [Pinned archives](assets/Sources) contain the original creator licenses. [Quaternius 1](https://quaternius.itch.io/universal-animation-library) and [2](https://quaternius.itch.io/universal-animation-library-2) are the free Standard editions. [Rokoko v1-4-4](https://github.com/Rokoko/rokoko-studio-live-blender/tree/v1-4-4) includes its LGPL license. No cloud account is needed for this offline operator test. The add-on stays disabled outside the test process. It reported missing LZ4 and boto3. Streaming and account functions remain unqualified. The script blocks Python connection attempts and subprocess launches, and restores the HTTPS context after registration. Do not use the optional account dependency installer for this test.

Run experiments in a copy to preserve the original receipts. The wrapper directs Blender preferences into local/blender-profile. The Python restore command verifies archive hashes before installing the add-on and unpacking libraries. It refuses to replace differing local files. The existing Three.js r187 and esbuild 0.28.2 are build-time dependencies available through the local node_modules link. Only the HTML is needed for standalone viewing.

```sh
python3 src/restore.py
python3 src/libraries.py
./blender control
./blender native
./blender retarget
node src/check.mjs
node src/build.mjs
python3 src/frozen.py
python3 ../../CapabilityForge/EI/inventory.py --check
```

The final command checks the registered snapshot. Re-exports may differ in bytes. Review evidence before changing any pin. To refresh the read-only OAuth observations in a copy use `python3 src/catalog.py` and `python3 src/presets.py`. The call helper only accepts preset listing. A future tool should preserve the independent GLB test and supply a compatible skinned mesh, bone hierarchy, clip, bind transforms, sample rate, evidence and license. No automatic provider switching or new runtime integration was installed.

Initial failures included unavailable NLA collection clear, unresolved action slots, and a test path alias on macOS. Remove tracks individually, bind the slot explicitly and resolve the base path before containment checks. A prior journal label broke recovery. The reader now interprets that one timestamped publication as observed. The stored record and write schema remain unchanged. [Frozen archive verification](proof/frozen.json) covers 2,532 archived files and eight web release files.
