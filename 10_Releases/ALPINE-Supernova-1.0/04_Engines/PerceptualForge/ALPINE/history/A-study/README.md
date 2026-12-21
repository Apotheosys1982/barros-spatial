# ALPINE • Descent — Supernova
### PERCEPTUALFORGE-ALPINE-002  /  Local movement study 01

Open **ALPINE.html** in Chrome. It runs directly from disk with WebGL2. The playable file includes the renderer, shaders, state simulator, browser controls, sound and supplied artwork. The production mountain, full rider rig and four comparative descents remain gated. No account, installation, network or Blender runtime is required.

| Action | Keyboard | Pointer / touch |
|---|---|---|
| Turn | A and D or left and right | Drag anywhere on the course or hold a directional button on touch |
| Tuck / slow down | W / S or up / down | Tuck / Brake |
| Jump while moving | Space | Jump |
| Pause or resume | Esc | Pause / Resume |
| Restart practice | R | Pause and select the run type again |

**Watch reversal** plays a repeating ten-second steering input through the same controller. Take over with live controls. Free ride has no edges. Gate run scores the midpoint when you pass between each pair of flags. The gutter at ±12 metres prevents wandering off the training lane. Time ends 24 metres beyond the last pair. The checkpoint saves every four seconds and on pause, including the current gate, timer and flight state. Local file storage depends on browser settings and file location. Keep using the same copy to resume.

Ride settings include reduced heading motion, four practice surfaces, sensitivity, light, sound, speed and telemetry. The jump and tuck affect the motion simulation. The photographic pose study has five visible steering poses and no dedicated crouch, brake or flight drawings. It translates the same rider through a jump. The current source is a small picture of a screen, so softness, cutout edges and discrete changes are visible. The character is intentionally visible in front of flags in this bounded study. A production foreground needs real depth handling.

### What is being measured

* src/state.js integrates 120 fixed steps per simulated second. The time cap is 150 ms per browser update. Steering, angular momentum, braking, track position, load, flight, impact, score and completion live outside presentation. Ordered run IDs distinguish one-shot events. Resumption clears presentation notifications. Real-world time lost on long stalls does not advance the practice clock.
* src/view.js uses the isolated RenderForge WebGL backend in src/renderforge.js. Half-float where supported, reduced sampling and explicit teardown. The camera follows a smoothed part of travel heading. A projected binding midpoint selects whole-rider UV windows with hysteresis. The same whole figure includes the board. Source positions are in references/anchors.json. No synthesized rider art. The title is a viewport over the supplied concept.
* The practice plane uses local coordinates and world-relative grooming, material noise and illumination. A contact shadow, directional shading, finite ribbon and transient spray follow state. Marks currently clear on takeoff. A real height profile, authored snow material and fully matched edge contact still need work. The practice lane proves no valley or forest capability.
* src/kinematics.js is an isolated mathematical candidate, independent of the five visible poses. Positive Y is downhill, positive X right, and Z up. The lab converts downhill to negative Z in Three. The assumed 1.58 m board, 0.54 m binding span and limb dimensions are tunable study parameters. The board pivots about an edge, boot targets use the same orientation, and two-link limbs solve against head, shoulder, wrist, hip and ankle targets. No human mesh, skinned costume or evaluated human performance. Never use an animation callback to add points.
* references/brief.md records the art decision and Mission Control request. The two boards serve separate purposes. The six-panel phone image contains two neutral poses. No nine-frame sheet is consumed. The empty intake form is optional authoring metadata for the next batch. Run node tools/validate-rider.mjs path/to/filled.json to inspect cell and anchor geometry. Each cell uses x, y, width, height and local pixel coordinates for all points, top left origin. The tool checks PNG metadata, shape and ordering, not actual pixel transparency or identity.

### Reproduce

Use Node 22.22.3 on Apple silicon and the lockfile. Existing local dependencies are isolated. A new machine needs npm ci before rebuilding, with network or a populated cache. The exported game always runs offline. Third-party runtime attribution is in THREE-LICENSE.txt.

    npm run build
    sh tools/verify-local.sh
    node tools/controls.mjs
    sh tools/rig.sh
    node tools/bench.mjs 901 1280
    node tools/record.mjs

Run one heavy job at a time. Work on a copy to retain original timings. The rig command prefers the repository's BlenderForge launcher. Else set BLENDER to the absolute Blender executable. The script produces only control data. Reimport animation through Three and compare each marker with the original targets. The browser checks use local Chrome, and the video recorder needs ffmpeg and ffprobe. It records a silent continuous browser walkthrough, using the reversal input, a manual override via simulated keys, a jump and the ten-gate controller test. The recorder streams compositor frames straight to video. It does not generate artwork. Recording and benchmark runs are separate. tools/probe.mjs prints a numeric color classification for source registration. tools/live.mjs is an optional local browser inspection helper.

Run the repository inspector from BARROS-Spatial with ./scope if this order is current, or python3 09_Verification/scope.py 04_Engines/PerceptualForge/ALPINE/scope.json. Check every issue before using its printed review digest. Never regenerate hashes just to dismiss a warning. tools/ledger.py records observed scope for this revision only. Review every row before adapting it for a future build. Review evidence in proof, the stage status in scope.json, and the acquisition decision in RECOVERY.md. To inspect the source archive without a checkout use node tools/audit.mjs.

### Next dependency

Receive the isolated reversal and aligned construction references. Review the photographic, pre-rendered, real-time and hybrid candidates against the same trace and camera, including mid-turn cancellation. Check actual boot lock, weight transfer, body mechanics, clothing, foreshortening and perceptual quality. After movement passes, complete and review snow. Only then construct the connected course and compare optimized spatial, relative, hybrid and cinematic variants. Keep camera coordinate changes separate from scene recycling. Treat prepared footage as a bounded comparison. No public release or operator sign-off.
