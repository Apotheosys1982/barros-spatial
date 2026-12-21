# ALPINE • Kestrel Pass 05

Open lab/ALPINE.html offline. Choose **10 gates · 4 jumps** and carry speed over the blue lips. The first spin and the double use the left hand. The second jump is a hands-free spin. The last jump uses the right hand.

- **G / Weddle** brings the front knee up and reaches to the toe edge, inside the left binding. The right arm opens palm-down.
- **F / Indy** reaches with the right hand between the bindings. The left arm opens palm-down.
- Choose on approach or during takeoff. Once the reach starts it stays on the selected hand until release. A grab key on open snow also starts a jump. Add Q or E for a spin. Toggle automatic tricks in Ride settings.
- A/D steer, W tucks, S brakes, Space hops, V looks back, Esc pauses, R restarts. The prior Kestrel build and saves are separate.

The names and hand positions follow [Snow Trainers](https://www.snowtrainers.com/trick-tips/weddle-grab/) and [Snowboard Addiction](https://snowboardaddiction.com/blogs/training-education/basic-grabs-on-a-snowboard). The palm-down balance pose is John's direction.

## Review
proof/Grabs.mp4 replays three grabs at 40% speed without the HUD using the deterministic course driver. proof/Air.mp4 is an alternate crop from the live recording with some tail occlusion by the controls. proof/Kestrel.mp4 includes the entire course with sound. Steering was automated through the keyboard event handlers. The original capture is lab/proof/Movement.mp4. Export frame rate is independent of game performance.

The default D rider reuses the existing geometry. Its gloves were rigidly weighted to the forearms. The runtime now transfers those weights to the existing wrists, preserves the original binding transforms and rotates only the free hand during a grab. The first fixed-angle roll left one palm nearly vertical. A second test exposed a wrist flip on release. The final version uses a continuous elbow reference and a distinct wrist roll per side. The orange knuckle panels identified the backs of the gloves. The glove width near the knuckles supplied the local palm axes.

The palm check samples the orientation of the skinned glove relative to local up through the same pitch and spin as gameplay. The contact check uses glove vertices relative to the nominal board edge. Glove fingers remain rigid. No finger curl or exact hand-to-deck collision is simulated. This pass covers the component rider. Earlier comparison riders remain available. No new performance certification or artistic acceptance is claimed.

## Reproduce
Use a working copy with local, proof and lab/proof directories. The shared node_modules is optional with npm ci from lab. Use Node 22, Chrome and ffmpeg. From lab run the following commands.

```sh
node tools/build.mjs
for check in park trick-inputs palm roll skin jump check browser record grabs; do node "tools/$check.mjs" || exit 1; done
cd ..
bash src/delivery.sh
```

Edit times in delivery.sh correspond to the original recording. Review actual times before cutting a new take. Run src/receipt.py after staging matching Desktop files.
