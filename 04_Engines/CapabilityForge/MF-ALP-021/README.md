# ALPINE 1.3.0 · Big Air

[Play online](https://alpine-supernova.netlify.app/) or launch the desktop app. Pick the fifth course, Big Air. From Switchback Ridge, move left once. There are 14 large kickers, two glacier crossings, 14 speed pads and 42 gates along 2,115 m. Use Free descent for practice, Freestyle for scoring, or race the gates and your rival. The Expert film and Ride with autopilot show the line.

## Timed takeoffs

On any new run, press Space or touch the trick pad when the board centre reaches the gold chevrons, 10 to 1 metres before the lip. Look for “Jump now” and then “Perfect pop”. A fresh press adds 0.35 s of hang time. Holding a button from outside the band does not trigger it. Keep sliding to chain tricks. Speed pads remain a separate mechanic.

Extra airtime is optional. The fourth and eleventh kickers give the rider enough forward carry to cross even at low speed and guard against jumping early onto the ice wall. The snow mesh plunges beneath the flight path, with no camera drop into the trench. Carry is limited to leave recovery space. Big Air extends the window for adding tricks. Previous runs and ghosts retain their original versioned inputs and physics. Start a new run to use the timing feature.

## Production and checks

The hero is a frame of the in-game female athlete over the second crossing, using the existing ALPINE replay capture workflow. The shoulder and deck separation, sky and clear area for the lower-left menu title drove the choice of shot 03 from 12 viewpoints. The ice-edge closeup and front camera had more visible wall area but a weaker silhouette. The wide side view initially revealed the far end of the terrain grid. The fissure now closes before the edges. The old view is preserved in art/rejected-open-edge.jpg. No new rider, generated artwork or Tripo job was needed.

Run node src/sim.mjs, node src/expert.mjs, node src/air-test.mjs, node src/clearance.mjs and node src/build.mjs. To reproduce the in-game captures, run node src/hero.mjs and copy art/shot-03.jpg to web/trail-air.jpg. Run node src/air-view.mjs and node src/check.mjs with no argument for web files, app for the installed offline resources or live for production. The optional bash src/air-film.sh encodes two excerpts of the recorded expert line and game audio. Offline rendering is independent of live frame rate.

[Timing trials](proof/ramps.json) · [Expert stats](proof/expert.json) · [Terrain checks](proof/after.json) · [Desktop](proof/app-air.json) · [Public site](proof/live-air.json)

Touch and viewport testing used Chrome emulation. No physical iPhone or sustained frame-rate certification. The prior desktop app remains under Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-020.
