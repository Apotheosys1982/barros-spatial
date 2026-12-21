# ALPINE 1.2.5 · Touch-down jump

Press anywhere on the bottom-right trick pad, including the labels and gaps. Contact queues one jump immediately. A 12 CSS pixel stroke selects the first trick, then 14 pixels per change of direction adds to the chain. A held pointer stays captured outside the pad. Lifting or cancelling ends the gesture without a second jump. Another finger can steer independently.

The pad is 196 × 119 CSS pixels at 844 × 390, increased from 180 × 105. The snowboarder still loads before takeoff. Ramp timing, landing recovery, steering and tuck, and trick eligibility remain simulation-controlled. Pressing during flight can add a trick without initiating another flight.

The BARROS Spatial mark from MF-ALP-018 remains visible above the whole app, even on unobstructed replays. The HUD and camera correction from MF-ALP-017 are retained.

## Verification

Run node src/build.mjs, node src/pad.mjs and node src/check.mjs. Pass app for the installed offline resources. The pad test checks nine press locations, holds one finger through landing and recovery, verifies a 6 px drift adds no spin, chains a 360, front flip and Weddle before release and checks concurrent steering. Run node src/views.mjs app for settings, both athletes, four game types and a competitive replay using a duplicate test ghost. These are Chrome touch emulation checks. Physical phone performance and artistic signoff remain open.

[Held press](proof/app-held.jpg) · [Chained tricks](proof/app-chain.jpg) · [Touch test](proof/app-pad.json) · [HUD and watermark](proof/app.json)
