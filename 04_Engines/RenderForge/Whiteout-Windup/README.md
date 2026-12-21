# WHITEOUT · Arc / Windup

Private RF-GAME-014D successor to Arc. Open WHITEOUT.html locally in Chrome. Use a browser with WebGL 2, floating-point render targets, WebAssembly and gzip DecompressionStream. The standalone file carries the game, Rapier, art, audio and light field. No runtime downloads. This is a local review build. No change to the published edition.

## Play

Power FEED, jump across the orange sill, then synchronize EAST, NORTH and WEST. Clear the drones and return to UPLINK. Active units warn before discharging. The three difficulty profiles alter durability, timing and suit loss. Checkpoints last for the session.

On mobile, start in landscape. If the browser declines element fullscreen, use the installed web app from a compatible local or HTTPS host. The Home Screen shortcut alone does not guarantee offline caching. The operating system retains control of system indicators.

* Left half moves. Flick up to toggle zoom, down to reset ammo. Tap to deploy the pulse.
* Right half steers. Tap twice for a burst or keep the second touch down and steer to repeat. Release ends repetition. Hold both thumbs still to pause.
* The prints mark comfortable starting points. The whole half works, even after a finger crosses the center. Each guide disappears on contact and returns independently. No biometric data is collected.
* Open Touch guide before starting or on pause to change sensitivity, mirror the controls, extend double-tap time or permit a single stationary hold to fire. Mobile links and jumps at the gate are automatic.

On desktop, use WASD, Shift and Space to travel. Look with the mouse or drag when pointer lock is unavailable. Use left click or F for a burst, right click or Q for zoom, G for pulse, R to reset ammo, E to link, P or Escape to pause and Shift + R to retry.

## Build and verify

Use Node 22 and npm 10. Chrome is used for browser checks. Python 3 and clang++ with C++17 support enable the independent bake and packaging. FFmpeg and ffprobe are required for video. Extract WHITEOUT-source.zip into an empty directory.

```sh
npm ci --no-audit --no-fund
node build.mjs
sh verify-flow.sh
sh motion.sh
sh review-frames.sh
node arc-test.mjs
node windup-test.mjs
sh windup.sh
sh arc/replay.sh
node web.mjs web-dist
```

Use npm ci --offline when the exact lockfile dependencies are cached. The build reuses assets/field.bin if its inputs and hash agree. Move that file aside before rebuilding to force native light transport. The clean.sh check needs the source ZIP and playable together, the npm cache and an empty temporary directory created by the script. Rebuilding on a different toolchain may change binary digests.

The original Ridge and Kinetic studies and legacy benchmarks describe prior revisions. For this build use verify-flow.sh and motion.sh. The latter records actual Chrome frames at deterministic simulation times and renders a mono soundtrack offline. The regular clip has 300 frames at 60 Hz. Slow.mp4 replays those same frames at one-third speed, silent. The capture rate is independent of runtime performance. The preservation checks require the parent BARROS workspace. See REVIEW.md for the private receipt.

## Private handoff

For the current hand animation, start with arc/take.js, arc/pose.js, arc/carry.js, flow.js, motion/palm.js and motion/landmarks.js. Keep the authored atlas in its original orientation. The thumb must appear to screen left when looking down at the open palm. Use hand-test.mjs to detect inverted pose triangles, then inspect the in-game sequence with review-frames.sh. Each carry pose includes its prop. The empty follow-through uses arc/arm.webp and hands off to the original resting layer. The legacy finger rig applies to the transition glove.

Start with game.js and plan.json. Change a patrol anchor in plan.json, rebuild and replay both routes. For interaction changes test gestures.js independently before modifying the DOM adapter in mobile.js. Keep the two half-screen owners distinct and the SVG guides pointer-transparent. Treat keyboard and gesture intents as inputs to the same action timeline. Do not edit the sealed master artwork in place. New perspectives need matching imagery and a new review. Check kinetic/qa.md before changing the palm anchor.

The Rapier loader in pack-physics.mjs matches the locked compat module and fails on a changed wrapper. Update its test when changing Rapier. Match every new blocking volume to solid() so the navigation and physics worlds agree. Wrecks occupy the physics world while the player nudges them without becoming trapped. Cues carry a simulation time and optional listener-space pan and gain. The film is a mono remix of captured cues.

The six snow contacts and three foreground transients use CC0 recordings from xkeril and johanwestling. See foley/sources.json for original links, exact edits and hashes. The new electrical and mechanical cues are synthesized. Three.js and Rapier notices are embedded in the playable.

## Arc inspection

Run arc-test.mjs after motion.sh. The timing is based on the third arm motion in a 30 Hz recording. The runtime uses continuous time and does not require the recording. The handoff clock is frame 175 in the reconstruction, with view units in screen heights. The final carry adjustment in anchor() changes vertical placement only, ending by the first 60 Hz open-hand key. The hand and the sphere share that adjustment. Keep the free object's origin tied to anchor(175).

The original studio frames under arc/ are the locked visual review. They precede the final vertical adjustment. Use the images from review-frames.sh and arc/replay.sh for the current game. To repeat the standalone study, redirect its output directory to a fresh location before running. The parent repo is optional for the archive build. The art gate validation and baseline integrity checks use the parent repo.

## Backswing

The windup function in arc/take.js moves the held glove, forearm and ball together. It turns the wrist outward, rotates the projected forearm and moves the reversal left of the frame. Its offset goes to zero before the original separation. flow.js compensates for the additional left margin on wide screens. Nothing is hidden by an animation timer. The original sleeve material and open-hand artwork remain sealed.

Run node windup-test.mjs against the built HTML. It isolates the active throw layer with its glow, draws over black and counts nonblack pixels at four aspect ratios. The expected trace has visible pixels, a continuous fully clear interval and visible pixels again. Inspect proof/windup.jpg from sh windup.sh after motion.sh for the full scene. The replay from sh arc/replay.sh runs once at normal speed and again at one quarter speed.
