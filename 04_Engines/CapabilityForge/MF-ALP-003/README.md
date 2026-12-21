# ALPINE · Timberline
**MF-ALP-003 | Supernova daylight and jump study | Private operator review**

Open lab/ALPINE.html directly in Chrome. The default rider D is the existing component assembly. The other three models are preserved for comparison. All four use the same control sequence in this study. Open the earlier MF-ALP-002 build to compare the original movement.

- Press **Space** once or tap **Jump**. The rider dips, extends against the snow, tucks in flight, reaches for contact and absorbs the landing. Holding the button gives one jump. The next jump is available after recovery.
- Use A and D or the arrows to edge, W for a speed tuck, S to brake, R to restart and Escape to pause. Touch supports dragging and buttons.
- **10 gates** is a 459 m test. Steer between flags and pass under the checkered banner. Free ride continues past the test distance. **Watch jump & carve** loops a controller demonstration. Press a key to take control.
- **Inspect 3D rider** keeps the plain studio and independent orbit for clothing and binding review. The daytime panorama only appears on the descent.

## Playback evidence
Open proof/Timberline.mp4 for the live offline Chrome session, driven by scripted keyboard inputs. The first jump starts near two seconds and the gate run starts near eight seconds. The clip carries the game's synthesized wind and contact audio. The short proof/Jump.mp4 repeats the first jump at one-third speed without sound. The uncompressed-time source capture is lab/proof/Movement.mp4. Timing and controls are in lab/proof/inputs.json. The capture rate is independent of the browser performance test.

## Implementation
The 120 Hz simulation owns the jump, prior flex, contact, edge transfer, landing and progression. Takeoff follows 28 loading steps and a 16-step push. The first upward integration occurs on step 44. Releasing Space leaves the jump committed and steering active. In flight, the path retains momentum while edge input changes the rider's balance and preparation for landing. Launch is automatic even from a speed tuck. The board tilts with the boots attached. The 24-bone controller solves linked knees and elbows in metres and exports the same target positions to Blender.

The snow grid is evaluated relative to the local slope, with a near-contact tangent and a compressed far drop to reveal the valley. The marked trail uses bounded steering. A shader approximates sun and tree shade. Nearby trees reuse RenderForge Whiteout-Ridge's fir atlas and curved branch construction. The mineral texture is from that same project. The distant mountains use one daylight panorama. The 3D camera samples the panorama by direction. The forest recycles seeded positions along the route. Snow tracks are split at takeoff and the simulated spray direction follows board yaw. No background network or external model calls are needed to play.

## Rebuild in this workspace
Use Node 22, the locked lab dependencies, Chrome, Python 3.11+ and ffmpeg. The existing node_modules link uses the sibling ALPINE toolchain. A fresh source checkout can run npm ci in lab. Use the already-built HTML for offline play.

1. Preserve the MF-ALP-002 sibling. Its packed masters/Supernova.blend is the immutable input to src/refit.py. Set BLENDER to the Blender executable if outside the shared BlenderForge install. This run used Blender 4.5.18 LTS.
2. From MF-ALP-003 run `bash src/update.sh` to regenerate motion, refit from the predecessor, re-export and compare. The editable output is masters/Supernova.blend. The 16 s animation is masters/Supernova-Motion.glb. The game controls lab/control/D.glb live. Rebuild only the browser bundle with `cd lab && node tools/build.mjs`.
3. Run `bash src/verify.sh 60` for a 60 s smoke test or change 60 to 905 for a separate sustained run. Run `cd lab && node tools/record.mjs` for new playback evidence. From the root of this study use `bash src/delivery.sh` for local copies. It refuses to replace existing Desktop files with different content. Preserve the original measurements before rerunning.
4. Review ART.md, BLACKBOX.json and scope.json. Recheck the ledger from BARROS-Spatial with `./scope`. Rebuilds and new clips invalidate the old hashes. Preserve prior results and review any differences before refreshing the ledger.
