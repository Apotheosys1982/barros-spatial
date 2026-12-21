# ALPINE 1.2.6 · Speed and touch controls

[Play ALPINE](https://alpine-supernova.netlify.app/) or open ALPINE.app from the desktop. Start a fresh run for the new physics. The previous desktop app is preserved under Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-019.

## Riding

Tap and release on the left to toggle tuck. The readout shows mph. Unboosted straight-line targets on level, groomed terrain are approximately 89, 92 and 95 mph at Cruise, Sport and Expert. Speed builds from rest. Edging, drag, collisions and braking can reduce speed. Boosts still add speed above the tuck target.

Touch any part of the right pad to start a jump. Keep sliding or lift and swipe again in flight. The first direction needs 9 CSS pixels and later changes 11. Flat jumps compress the original crouch and push-off into 12 simulation ticks (100 ms). Automatic ramp takeoffs stay timed to the lip. Releasing does not jump again. Airborne touches can add moves until the landing preparation window. The larger BARROS Spatial mark is inset from the bottom and right safe areas and lets gestures pass through.

## Continuity

New runs record physics version 5. Existing version 4 ghost times, checkpoints and replay inputs retain their original physics. Expert runs were re-recorded against the new simulation. High-speed ramp flight duration respects approach speed to leave room for landing before the next ramp. The old expert inputs remain available for paused version 4 demos.

## Verification

Run node src/sim.mjs, node src/physics.mjs and node src/clearance.mjs to check physics and camera clearance. To regenerate expert inputs after changing physics, run node src/expert.mjs after building the simulator, then repeat the checks. Rebuild with node src/build.mjs. Chrome checks are in src/check.mjs, src/phone.mjs, src/pad.mjs and src/views.mjs. With no argument they open the offline web build. Use app for installed resources or live for Netlify.

[Speed checks](proof/physics.json) measured seconds 5 through 10 on Kestrel with no steering, braking or speed pads, across all 15 pace and surface combinations. [Expert runs](proof/expert.json) and [camera clearance](proof/after.json) cover all four courses. [Touch checks](proof/live-pad.json) include simultaneous steering. [Viewport checks](proof/live-phone.json) include portrait, normal landscape and short landscape, with simulated safe area insets. Chrome touch emulation does not establish physical iPhone input latency or Safari rendering. No new artistic or frame-rate certification is implied.
