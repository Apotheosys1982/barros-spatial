# Lanternwood • Grove

PF-GROVE-004 extends the local Courier Trials edition. On this Mac double-click the existing Lanternwood app or open dist/Lanternwood.html in Chrome. Close other Lanternwood tabs before continuing. The version 1 save namespace is unchanged. File URL save availability depends on the browser and profile.

## Controls

Walk with WASD, arrow keys, or a drag. Hold R to run. Space jumps or climbs. E interacts. J opens the Journal. I opens the satchel. 1–4 select gear. Use Shift or the large action button. All of Pip’s held equipment disappears after its action.

* Gold brackets show the automatic target. Move closer, turn toward it or hover over another in reach. Click or tap a target to lock it, or cycle with Tab. The lock turns teal. An amber marker means Pip will walk into range with the sword when you press Shift. The bow and sling favor unlit fireflies over nearby shrubs. A cut bush drops out of targeting until it returns. The shield needs no target.
* Tap Shift to sweep. Lock a bush first to chop it. The selected gear changes via 1–4 and the satchel. X and C are retired.
* Hold Shift or the action button to chain into Rise and Spin. Three quick presses lead to Comet. A press during an animation queues the next step. One hold plays one combo.
* Try the hedges by the two signs in Starling Square, or open Journal and walk to Clover Yard. At the bell, use Guard when the ring turns blue. At Firefly Range, either ranged item lights fireflies. Claim the reward in Journal → Quests.
* In town visit Bramble Pantry or Quill & Co. to buy, sell and trade. Esc pauses. The Sky Letter quest remains open alongside the trials.

## Runtime

The player has a single visible body at a time. The action player displays a complete Pip cel with nearest-neighbor sampling, its own matched shadow and the original ground anchor. src/gear.js now handles resident parcels, the bell ring and airborne items after release. The artwork in art/pip-actions.png comes from a build-time pixel animation pass on the existing Pip character. No sword, shield, bow or sling icon is attached to the player at runtime. The ImageGen study in direction/motion-study.png guided the key poses. The original character generator controls the registration, palette and face. The original satchel artwork and authority files remain intact. The previous inventory captions describe the equipment. Shift and targeting instructions are in Settings. src/targeting.js keeps interaction routing separate from action selection, scores available on-screen plants and fireflies, and retains the chosen object at action start. Range, height and viewport checks are approximate. The selector checks the camera view against solid props and respects cutaways. It does not simulate free projectile physics.

The action sheet spans 8 directions and 8 clips. See src/motion.js for frame counts, impact indices and clip lengths. tools/action-frames.js authors the poses, including separate footprint, torso, scarf, elbow, grip and trail positions. tools/paint.mjs exports the transparent sheet and review images. Cell coordinates use a 112 × 96 pixel window, foot registration at (56,74). Existing sprites rest in the 48 × 48 core. Initial edge-clipped poses are recorded under evidence/rejected.

Only large foreground props can enter the cutaway pass. It requires several covered sprite samples with a lower threshold for restoring the object. Shrubs and hedges never become outlines or collision surfaces. Decorative trim attached to architecture stays part of its parent. Individual shrubs use stable district keys. A cut at the contact frame parks the original instances, scatters pixel leaves, and records a return time 18 gameplay seconds later. The last 0.64 seconds animate growth. First-time rewards and quest progress persist separately. A previous-edition cut flag counts as harvested, with the plant grown back. Timer updates use simulation time, so pausing stops regrowth. Surface collision uses approximate local volumes for larger objects including the Ribbon Mill cargo, bridge rails, trees and roofs.

## Reproduction

Use Node 22 with the locked dependencies, Chrome, and ffmpeg for the optional movie. The workstation uses the same node_modules link as Trail. Run from PocketForge-Grove.

    node tools/paint.mjs
    node tools/build.mjs
    node tools/surfaces.mjs >evidence/paths.json
    node tools/traffic.mjs >evidence/traffic.json
    node tools/inspect-actions.mjs
    node tools/aim-test.mjs
    node tools/target-cover.mjs
    zsh tools/verify-final.sh

The test suite includes sprite playback, walk-through foliage, two combo branches, a full training quest, merchants, saves, traffic, touch and traversal. inspect-actions uses controlled animation time and seeded viewpoints. continuous-trial travels on the regular routes from a new game. The silent clip uses a fixed 30 Hz game clock and a closer inspection camera in Clover Yard. It records the WebGL layer without the DOM controls. It is not a frame-rate measurement. The phone tests use Chrome emulation.

The previous launcher bundle is in the directory recorded in evidence/backup.txt. Restore that bundle to the desktop to revert. The original PocketForge and PocketForge-Trail distributions remain separate. No public release is authorized by these checks.
