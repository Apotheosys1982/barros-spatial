# ALPINE 1.5.4 · Continuous air

[Play the current release](https://alpine-supernova.netlify.app/?pad=154) · [Inspect the female Melon](proof/femaleMelon-90.jpg) · [Both riders](proof/inspection.jpg)

## On the mountain

Start a fresh run with automatic tricks enabled. Ride off a large ramp without touching the pad. On the final Crown Drop, the rider links five revolutions into one arc. A manual grab or flip leaves the spin running. For a manual Melon tap the lower left corner in the air or swipe toward it. A direction change can reverse the spin when there is time. Old recordings and resumed old runs retain their original physics.

## How it works

Revision 10 uses one signed, unwrapped angle per jump. Each new yaw command requests a destination in whole revolutions. The controller blends angular velocity toward the rate needed to reach that destination on the landing tick. It awards points at full turns without pausing. The speed limit rejects late extra turns. Flip and hand channels run independently. A carried jump updates its remaining airtime at the ramp lip. The keyboard path uses one arc to touchdown. Previous tapes use their recorded simulation revision and existing record keys.

The female leading heel grab uses the same M02 heel target and character as 1.5.3. Pelvis offset, spinal flexion, knee direction, shoulder angle, elbow pole, wrist approach and free arm are blended by grip amount. The reference is in the preceding Heel-Grabs-153/art/M02.png. The measured contact is the rig's grip point, not every finger or a cloth collision test. No external reconstruction was commissioned.

## Reproduce

Keep this directory beside Heel-Grabs-153, Trick-Pad-151, Trick-Pad-152 and MF-ALP-012, with their local simulation bundles and shared MotionForge and ReplayForge sources. Use Node 22 with the sibling node_modules link. Run the following from this folder with Chrome installed.

```sh
node src/sim.mjs
node src/continuity.mjs
node src/heels-test.mjs
node src/pad-test.mjs
node src/overlap.mjs
node src/build.mjs
node src/inspect.mjs
node src/mobile-pad.mjs web
node src/regression.mjs
```

The installer and publisher are separate release operations. The desktop installer retains 1.5.3 under local. The browser check emulates touch at 844 × 390. Hardware iPhone testing and final visual approval remain with John. The old pause count covers one representative Crown Drop. The new sample counts exclude non-spinning flights. Results are under proof.
