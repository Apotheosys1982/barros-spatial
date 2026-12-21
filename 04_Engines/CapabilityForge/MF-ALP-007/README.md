# ALPINE • Supernova — Freestyle Cinema / 07

Open lab/ALPINE.html in Chrome offline. The matching Desktop copy is ALPINE-Cinema.html. Choose Watch 720° Weddle to start just before takeoff. Pause and change the camera while the board is above the snow. The trick button returns to the highest-scoring jump. The slider moves by simulation tick. Competitive framing includes the companion when present. Exit returns to your menu without replacing the race checkpoint. The fixed camera choices during riding are Chase and Low pursuit in Ride settings. Adjust their distance there. Reduced motion removes steering anticipation and the speed lens adjustment.

## Play

* Time attack saves the best scored run separately for each of four courses. A missed gate adds two seconds. Rerun the course to see a translucent opponent.
* Freestyle awards 360 per rotation and 100 for the held grab. Linked clean landings earn up to 1.75× on the fourth trick. Braking at impact, a substantial skid, landing near the boundary or a scoreless jump breaks the chain. The best is stored by course.
* Free descent continues past the finish. Use R for a new run. Free descent and the included demo never write a competitive best.
* Steer with A/D or arrows. W tucks, S brakes, Space jumps, G reaches for Weddle, F for Indy and Q/E chooses spin. V looks back. Escape pauses or leaves a replay. Mobile controls include drag and touch buttons. The third assisted ramp targets a 720° Weddle if the flight permits it.

The four trails share the same elevation profile, lips and station. Switchback Ridge has the tightest turns, forest cover and 15 gates. Kestrel Pass is more exposed. Phantom Basin uses deep powder with a lower-drag line. Supernova Park has a gentle centreline and groomed markings. The latter three use ten gates. Mountain is the default adaptive surface. Surface overrides are for comparison.

## Recording and recovery

Time attack and Freestyle keep the most recent completed run of up to five minutes, including the previous best in Time attack. Select Replay last run. On desktop use Save run and Open run to move a JSON file. Data is local to the browser and path. The game has its own save keys. Switchback's launchers, runs and browser keys remain untouched. Browser profile data is outside the zip. The bundled lap comes from the 61 recorded keyboard changes of the previous 15/15 demonstration. Its companion is a separate steering test lap. These never seed personal records.

The 32.1 s film uses the game's actual assets and recorded movements with a fixed-tick render at 30 frames per second. Multiple angles revisit the same jump. The last shot returns to the course and includes Indy. Slow motion runs at half or quarter speed. Music runs at its original tempo and the mixer follows the selected frames. This export measures neither live performance nor physical latency.

## Reproduction

Use a scratch copy under CapabilityForge with the sibling MotionForge, ReplayForge, GameAudioForge and MF-ALP-006 folders. The staged HTML needs none of those tools. The lab uses the existing PerceptualForge Node dependencies. In a clean environment run npm ci in lab from its lockfile. Build with node tools/build.mjs. The game reads the already printed Sonic stems. See GameAudioForge/Alpine for instrument and production details. To recover the demo use node tools/recover.mjs before building. Keep archive and local directories available.

From lab run node tools/NAME.mjs for check, park, jump, trick-inputs, skin, ik, palm, roll, contact, independent, ghost, conformance, browser, playback, framing, shots, landscape and capture. Run these one at a time. From the parent use python3 src/benchmark.py 900 and python3 src/media.py. Run src/stage.sh only when staging the matching build. Desktop copies are never silently overwritten.

The rider's raised sleeve visibly narrows at the shoulder. See MF-ALP-008 for a separate experiment. Numerical contact checks are independent of artistic sign-off. No release or visual approval is implied.

The 900 s measurement covers the Cinema build only. Concurrent work included preparation, model transfer and mesh processing for the separate Weddle experiment. This is a shared-machine result. It excludes the experimental model substitution build.
