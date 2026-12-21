# ALPINE 1.3.1 · Board contact

[Play online](https://alpine-supernova.netlify.app/) or open ALPINE on the desktop. [Side-by-side views](proof/comparison.jpg) show 1.3.0 on the left and 1.3.1 on the right. The review used matched Powder poses at 4,780, 4,958 and 5,214 m. Steering and course are reconstructions from stills. No original input tape was supplied.

## Grounded riding

The previous release used a single slope estimate, a uniform edge pivot, and the original rocker of each reconstruction. This could lift a whole section of the board. A hard join at each ramp crest also left gaps under both ends just before takeoff.

The rider, rival and ghost now align to the rendered snow triangles along the loaded edge and across the board. Each board has relative shapes for loaded curvature and fore–aft flex. The grounded male poses also have measured edge pivots. The board retains short curved tips, releases the edge during extension and returns to its airborne shape over the first 22 cm of clearance. The contact shadow follows the slope. A continuous visual curve spans 2.4 m on each side of each lip. Snow particles and camera clearance use that surface. Jump triggers, trajectories in the simulation, scoring, recordings and the original character files remain unchanged.

## Verification

[Contact measurements](proof/contact.json) cover 122 states each on the two playable riders and the legacy skeletal male. The tests span all five courses, with one grounded approach per ramp and additional samples during banked turns, landing, recovery and free descent. The first three cases reproduce the reported distances with tuck on. The next three exercise untucked riding. The remaining cases include the expert runs' input histories.

The independent test bundle casts vertical rays from the visible skinned vertices to the rendered triangles. Values are millimetres, rounded, in sixteen 10 cm longitudinal sections from nose to tail. Each section records its lowest clearance. The running area uses the central twelve sections, excluding the turned-up ends. Negative values indicate compression into the snow. Rear half covers the middle to 60 cm aft. The tail metric covers the last 10 cm. A carve can still lift the opposite edge. These sampled checks do not certify exact contact at every frame.

Run node src/contact.mjs before, node src/contact.mjs, node src/stats.mjs and node src/comparison.mjs to reproduce the [baseline](proof/contact-before.json), [revision](proof/contact-after.json) and captures. Instrumentation stays in local. Run node src/sim.mjs, node src/air-test.mjs, node src/clearance.mjs, node src/build.mjs, node src/check.mjs and node src/air-view.mjs for the release. Append app or live to the last two for desktop resources or production.

[Jump tests](proof/ramps.json) · [Camera checks](proof/after.json) · [Desktop](proof/app.json) · [Netlify](proof/live.json)

Testing used Chrome with touch emulation, including the desktop app’s offline resources. Physical iPhone behavior and sustained performance were not measured. Previous desktop build retained under Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-021.
