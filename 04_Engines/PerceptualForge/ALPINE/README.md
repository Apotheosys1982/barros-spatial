# ALPINE • Descent — Supernova
### PERCEPTUALFORGE-ALPINE-002  /  Local 3D movement study 03

Open **ALPINE.html** in Chrome. It runs directly from disk with WebGL2. The playable file includes the renderer, shaders, state simulator, browser controls, sound and supplied artwork. The browser uses the full skinned 3D rider. The production mountain and four comparative descents remain gated. No account, installation, network or Blender runtime is required.

| Action | Keyboard | Pointer / touch |
|---|---|---|
| Turn | A and D or left and right | Drag anywhere on the course or hold a directional button on touch |
| Tuck / slow down | W / S or up / down | Tuck / Brake |
| Jump while moving | Space | Jump |
| Pause or resume | Esc | Pause / Resume |
| Restart practice | R | Pause and select the run type again |

**Inspect rider** opens the same GLB used for play. Drag or use the angle slider to turn it around. Adjust edge pressure and tuck, or switch to Deck view for the assembled board, boots and bindings. Back returns to the menu. Camera inspection is independent of the running simulation.

**Watch reversal** plays a repeating ten-second steering input through the same controller. Take over with live controls. Free ride has no edges. Gate run scores the midpoint when you pass between each pair of flags. The gutter at ±12 metres prevents wandering off the training lane. Time ends 24 metres beyond the last pair. The checkpoint saves every four seconds and on pause, including the current gate, timer and flight state. Local file storage depends on browser settings and file location. Keep using the same copy to resume.

Ride settings include reduced heading motion, four practice surfaces, sensitivity, light, sound, speed and telemetry. The jump and tuck affect the motion simulation. The 3D character is driven by continuous joint targets. Dimensions and fabric behavior are engineering approximations. The assembly needs independent visual review, particularly where the sleeves meet the jacket, the cargo pockets approach the shell and the boots overlap the cuffs.

### Editable 3D rider

Open **control/Supernova.blend** in Blender 4.5.18. The Supernova object is a single weighted mesh bound to MotionTargets. Play frames 1–481 at 30 fps for the scripted 16-second test. The deck, hardbacks and boot hardware have rigid bone weights. Knees and elbows transition between adjacent bones. The helmet and gold lens follow head orientation. Named material regions preserve the palette. The editable model uses dimensional profiles, folded cross sections, piping and modeled panel boundaries. The rebuild reads brightness variation from the supplied turnaround onto garment vertices. A web shader adds fine variation to the fabric, so the Blender material preview differs. Review proof/visual-review.md for the visible limitations of the current model.

**control/Supernova.glb** exports the rest skin. Browser animation is live. External viewers opening the GLB alone show its rest pose. **control/Targets.glb** and **control/Targets.blend** contain only the numerical control motion, retained for exchange checks. Do not substitute these for the character.

### What is being measured

* src/state.js integrates 120 fixed steps per simulated second. The time cap is 150 ms per browser update. Steering, angular momentum, braking, track position, load, flight, impact, score and completion live outside presentation. Ordered run IDs distinguish one-shot events. Resumption clears presentation notifications. Real-world time lost on long stalls does not advance the practice clock.
* src/view.js uses the isolated RenderForge WebGL backend in src/renderforge.js. Half-float where supported, reduced sampling and explicit teardown. The camera follows a smoothed part of travel heading. src/athlete.js consumes the complete binary GLB through GLTFLoader and updates the 24 bones in hierarchy order. There is no sprite fallback. The title uses the supplied concept photo, and the actual player always uses 3D. The in-game telemetry labels are movement bands only.
* The practice plane uses local coordinates and world-relative grooming, material noise and illumination. A contact shadow, directional shading, finite ribbon and transient spray follow state. Marks currently clear on takeoff. A real height profile, authored snow material and fully matched edge contact still need work. The practice lane proves no valley or forest capability.
* src/kinematics.js is the shared solver for the Blender control trace and live model. Positive Y is downhill, positive X right, and Z up. The lab converts downhill to negative Z in Three. The assumed 1.58 m board, 0.54 m binding span and limb dimensions are tunable study parameters. The board pivots about an edge, boot targets use the same orientation, and two-link limbs solve against head, shoulder, wrist, hip and ankle targets. Review the mesh with actual motion. No live cloth simulation. Never use an animation callback to add points.
* references/brief.md records the art decision and Mission Control request. The directional camera, visual concept, equipment and turnaround sheets serve different purposes. No newly generated images. The original isolated PNG request was canceled when the operator fixed the rider representation to real 3D.

### Reproduce

Use Node 22.22.3 on Apple silicon and the lockfile. Existing local dependencies are isolated. A new machine needs npm ci before rebuilding, with network or a populated cache. The exported game always runs offline. Third-party runtime attribution is in THREE-LICENSE.txt.

    npm run build
    sh tools/model.sh
    shasum -a 256 -c proof/skin-hash.txt
    node tools/skin.mjs
    sh tools/verify-local.sh
    node tools/bench.mjs 901 1280
    node tools/record.mjs

Run one heavy job at a time. Work on a copy to retain original timings. The first build uses the packaged GLB. The Blender step regenerates the control trace and model if editing the athlete. To check the shipped evidence without overwriting measurements run node tools/audit.mjs before rebuilding. Exit 1 records pending work. Exit 2 indicates an inventory or file mismatch. The model command prefers the repository's BlenderForge launcher. Else set BLENDER to the absolute Blender executable. The model script first produces controls and then binds the garment and equipment skin. Reimport animation through Three and compare each marker with the original targets. The browser checks use local Chrome, and the video recorder needs ffmpeg and ffprobe. It records a silent continuous browser walkthrough, showing interactive inspection and using the reversal input, a manual override via simulated keys, a jump and the ten-gate controller test. The recorder streams compositor frames straight to video. It does not generate artwork. Recording and benchmark runs are separate. tools/probe.mjs prints a numeric color classification for source registration. tools/live.mjs is an optional local browser inspection helper.

Run the repository inspector from BARROS-Spatial with ./scope if this order is current, or python3 09_Verification/scope.py 04_Engines/PerceptualForge/ALPINE/scope.json. Check every issue before using its printed review digest. Never regenerate hashes just to dismiss a warning. tools/ledger.py records observed scope for this revision only. Review every row before adapting it for a future build. Review evidence in proof, the stage status in scope.json, and the acquisition decision in RECOVERY.md. To inspect the source archive without a checkout use node tools/audit.mjs.

### Next dependency

Review the live athlete against the supplied sheets. Validate garment deformation, stance, binding contact, head direction, transitions and balance corrections. The operator requires one real 3D player for the later comparison. The early flat build is retained as history outside this active source package. After movement passes, complete the snow lab and obtain a separate visual review. Only then construct the connected course and compare optimized spatial, relative, hybrid and cinematic environments. Keep camera coordinate changes separate from scene recycling. Disclose any cinematic interaction limits. No public release or operator sign-off.
