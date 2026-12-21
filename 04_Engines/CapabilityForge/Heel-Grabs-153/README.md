# ALPINE 1.5.3 · Heel grabs and automatic spins

[Play on Netlify](https://alpine-supernova.netlify.app/?pad=153) · [Inspect both riders](proof/inspection.jpg) · [Chase camera](proof/chase.jpg)

## Riding

Keep **Auto tricks on jumps** enabled and ride off the ramp, or tap once to get the timing bonus. The first 16 simulation steps (133 ms) allow a manual start. The flight planner fits one to five turns into the remaining airtime, using the existing eased curves and alternating directions by ramp. Some ramps add a flip or a grab. Any manual trick cancels future automatic actions for that jump. Existing movements retain their original timing. Flat jumps stay manual.

| Trick | Airborne tap or swipe | Keyboard | Hand and rail |
| --- | --- | --- | --- |
| Weddle | Upper left | G | Leading, toe |
| Indy | Upper right | F | Trailing, toe |
| Melon | Lower left | B | Leading, heel |
| Stalefish | Lower right | N | Trailing, heel |

Here “back” means the heel edge between the bindings. Both tips remain free. See the [grab reference](https://www.redbull.com/us-en/learning-snowboard-tricks-the-easy-way-infographic). A grounded pad press always jumps. For a manual grab, swipe diagonally or tap that corner in flight. Finishing the trick still depends on airtime.

## Source and rigging

- The approved male and female designs supplied the image generator references. The four independent crops in art are the male Melon and Stalefish followed by the female pair. Each went into its own Tripo Studio HD v3.5 job with standard geometry and texture. The visible balance went from 1,360 to 1,200. Originals and task receipts stay local. No model regeneration is needed to rebuild.
- The single-view reconstruction inferred a wider board and different unseen jacket fronts. The initial deck estimate tilted S01. Fit the plane from its lowest points with src/deck.py before transferring targets. The male meshes use the existing 14-node PoseAtlas skin with weights diffused over the surface, independently pinned deck and boot regions, and animated transitions. src/points.json holds the rig control annotations. The female rig uses the reconstructed glove offsets and balancing arm vectors in lab/src/heel-targets.json. Its bone lengths, clothing, deck and hair attachment stay continuous. Two-bone reach is checked at full hold. The elbow and fingers remain approximate. The male mesh handoff and colors can still be visible on close inspection. Visual sign-off remains with John.
- src/groom.mjs rebuilds just the hair of the archived 1.5.2 female GLB. Seven overlapping chestnut locks, 109 strand meshes, distinct widths, bends and lengths share the turquoise tie and original eight-joint wind system. Two displacement targets vary the tip motion with speed, lateral load and wind. The compressed chase perspective sometimes hides the separation. The effect is easiest to inspect from a rear three-quarter angle.
- Version 9 simulation preserves the previous command path for old films. New pad values 14/15 are heel presses and 16/17 are slides. The replay writer adds the marker offset before the six low flags, so slides above 15 decode correctly. New recordings need this build or later. The original release and its ghost storage keys are preserved.

## Reproduction and tests

From this directory with the existing lab dependencies and shared BARROS engines, run `node src/sim.mjs`, then `node src/build.mjs`. Open web/index.html offline. To reproduce the groom, run `node src/groom.mjs` first. Run `bash src/check-release.sh` for the main verification, then `node src/pad-test.mjs`, `node src/overlap.mjs`, `node src/crown-test.mjs` and `node src/envelope.mjs`. Run Chrome checks serially on memory-constrained machines. The qualification is for Chromium touch emulation and the desktop app resources. Physical iOS responsiveness and sustained frame rate remain unmeasured.

The [simulation checks](proof/heel-trials.json) include ramp takeoffs with and without a pad tap, manual takeover, old replay comparisons and both heel grabs combined with a backflip and spin. The [browser checks](proof/regression.json) cover six expert films, legacy imports, finish commits and ghost racing. The [Netlify controls](proof/live-touch.json) include both new corners. The [review clip](proof/ALPINE-153.mp4) uses the game renderer with a side camera at 60% speed and a normal-speed Crown Drop. It is silent and rendered offline.

A prior short-hop browser test spent enough of its 103 ticks on successive browser round trips that the requested spin no longer fit. The new harness sends an ordered drag without blocking on each reply. It separately verifies a five-pixel jitter on flat snow, before reaching a ramp. The live check still requires simultaneous pitch, yaw and a grab with exactly 910 points on landing. The game timing was kept intact.

Use `node src/groom-check.mjs` to check that all 47 original non-hair buffer views and the skeleton, materials and equipment remain unchanged. The comparison source is the archived Trick-Pad-152 revision. Use `node src/preview.mjs` for the silent offline review film. The film uses a separate camera and excludes the HUD.

To rebuild the fitted poses from the four existing local Tripo exports, use `bash src/rebuild-poses.sh` in a working copy with the existing lab Python environment. Avoid running the paid reconstruction script again. The release sources already include the fitted files.
