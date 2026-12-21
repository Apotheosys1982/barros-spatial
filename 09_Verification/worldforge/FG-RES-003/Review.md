# FG-RES-003 • Seaglass garden

Private playable build in 04_Engines/WorldForge/dist/index.html. Choose Play, press M, select Roof garden, walk toward the gold opening and press E on the timber landing. The existing spiral, terrace and external stairs also lead here. Human and cat riders only. Third person returns after the automatic first-person ride. R resets, Escape skips.

## Layout and asset manifest

Metres, Y up. Residence 10.09 × 7.40 on the ground, upper floor at 3.14, roof at 6.0135. Floor-to-slab clear height roughly 2.8 downstairs and 2.5 upstairs. Roof spans X −7.05…3.96 and Z −2.64…5.38. Human radius/height/eye 0.30/1.82/1.68, cat 0.145/0.59/0.47. During the ride a seated camera follows the spline and the standing mesh is hidden. Pool 8.8 × 8.3, water −0.11. No change to the terrace slide.

* src/garden-assets.js and roof-garden.js supply timber pergola and lounge at (−4.75,3.55), dining at (1.66,3.55), open lookout at X −0.36, lighting, flower beds, ornamentals and a circulation spine at Z 1.27. The slide branch follows X −3.60. Existing feeder, irrigation and water dish remain. Furniture is scenery.
* src/tube.js makes two concentric swept meshes, rolled lips, flanges, offset supports, guide rails and collision proxies. See tube.svg and tube.json. Approximate exterior collisions use overlapping sections. The starter platform and spline are fixed to the canonical house and hide on detachment. No alternate siting is claimed.
* src/flume.js controls alignment, the 120 Hz ride, velocity transfer, ballistic exit and recovery. The route curves without a spiral to avoid nearby boards. Escape skips, R aborts. GameAudioManager routes a velocity-filtered water loop and delayed reflection to Player, with a splash on contact. The loop stops on impact, interruption or scene disposal.
* src/functional-placement.js and tools/check-placement.mjs test grouped geometry in the axis-aligned residence frame. See interior/Review.md and placement.json there. No claim of universal oriented validation. No external assets or new packages. LightForge stayed suspended.

## Chrome evidence

Before and after 1280×800 fixed rooftop view, six seconds per run, 60.0 FPS and p95 16.8 ms for each. Submitted calls rose 877 → 891, triangles 340942 → 401238. Rendering headroom and long sessions unmeasured. HTML grew from 3976954 to 3988144 bytes. Rebuilt byte-identically. See changes.json for source digests.

Ten consecutive rides in one offline Chrome page with alternating avatars, first and third person. Every run completed, reported swim, moved under input, restored mode and had zero remaining flume sources. See rides.json for rAF timings and camera traces. The first ride was recorded continuously via canvas and an audio bus tap, converted to ride.mp4. The garden movie uses fixed-step Chrome input. The isolated interior movie replays sampled controller coordinates. Both walkthroughs are silent. See motion.json for equal impacts at 30, 60, 120 and 144 Hz; peak 7.1 m/s. The tube.svg flight is an illustrative 7 m/s calculation. Actual impact X 0.600 Z −10.980.

First repeat attempt read a hidden prompt and timed out. Changed QA to require visibility. Old swipe QA used a pre-expansion front door location; corrected the spawn to 5.68 m. See first.log and modes-old-route.log. The menu reset check and Player volume check are in menu.log. The full controller route includes boarding from the garden stairs with both avatars in extended-routes.json. Additional modes and house results in modes/ and house/.

The sampled routes cannot exclude every free camera, furniture or animal contact. First-person riders have automatic look during travel. Artistic and operator acceptance pending.
