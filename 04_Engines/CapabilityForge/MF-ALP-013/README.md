# ALPINE · Dual Athlete 1.1

MF-ALP-013 · [Play online](https://alpine-supernova.netlify.app/) · [Play locally](web/index.html) · [Inspect the new rig](Inspection.html) · [Boot registration](proof/Feet.jpg) · [Film frames](proof/Film.jpg)

Choose the female or male Supernova, drag to turn, then confirm. Pick any trail and pace. Time attack and Versus save the fastest adjusted run on this device for that course and pace. Ski gates cost two seconds when missed. Versus adds the other athlete as a computer-controlled competitor under the orange chevron. The blue rider is the optional previous best. This is single-player. The riders do not collide. Finish once to create a ghost. Use Replay last run and Save run to take a recording between devices, or Open run to view [the 22-gate example](proof/Race.json).

| Control | Action |
|---|---|
| A / D or arrows | Steer |
| W / S or up / down | Tuck / brake |
| Space | Load and jump |
| Z / X | Front flip / back flip |
| G / F | Weddle / Indy |
| Q / E | Spin in either direction |
| V, Esc, R | Hold for reverse view, pause, restart |

Tap a flip key while approaching the lip, during compression or up to 12% into flight. On open snow a flip can start its own jump. Add either grab. A short flight under 96 simulation ticks cannot support a flip. Hold a diagonal line through turquoise chevrons to collect speed. A driver needs to pass within 1.7 m of the pad center on the ground with brake input below the threshold. Each pad fires once per rider. The initial kick is up to 6.25 m/s with a 1.65 s boost window and 39 m/s ceiling. Cruise, Sport and Expert raise target speeds 12%, 21% and 31%. Actual speed depends on grade, drag, turns and boosts.

Each course now extends from 459 to 705 downhill metres, with two extra jumps, seven extra gates and seven pads. The old personal best tables are intact. Longer runs use their own tables. Previous version 2 files play with the original finish, gates, speed rules and default male identity. New version 3 files store the pace and athlete, 120 Hz control changes including flip direction, and optional rival and best tapes. Only the computer opponent starts off-center. The controller steers at the next gate with a periodic wider line on easier settings. The result compares adjusted finish times.

## Evidence

- [Design](art/Turnaround.png), [on-board concept](art/Riding.png), [equipment](art/Equipment.png), [rendered angles](proof/Turnaround.jpg), [independent review](art/qa.md).
- [Editable animated project](assets/SupernovaFemale001.blend) and [animated GLB](assets/SupernovaFemale001.glb). The sample contains two five-second passes with a reset between them. Runtime uses the canonical rig, driven by player input. Flips, spins and route translation are world transforms in the game.
- [Consistency and limitations](Consistency.md), [equipment test](proof/boot-lock.json), [course tests](proof/simulation.json), [touch and reload](proof/live.json), [performance](Performance.md), [verification](BLACKBOX.json).
- [Versus run](proof/ALPINE-Versus.mp4) and [quarter-speed matched jumps](proof/ALPINE-Flips.mp4). The camera follows a scripted 120 Hz driving tape. The full run includes a synthesized game mix. The comparison is silent and shows female left and male right. These offline captures precede the addition of the rival's separate snow groove and final pelvis reach limiter. They are not frame-rate measurements.

## Recovery

Keep the entire web folder together for offline use. Only its eight static files belong on Netlify. The pre-update launcher remains in ~/Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-012. Branch dev/mf-alp-013-dual-athlete preserves the 012 folder.

Use the existing Node, Three, esbuild, Playwright, Chrome, Sharp and BlenderForge installations. From this directory, run node src/build.mjs for the game. Run node src/sim.mjs before node src/rules.mjs, node src/line.mjs and node src/smoke.mjs. Run node src/release.mjs for the local layout and touch suite. Use its app or live argument to target the installed or published version. Run node src/tracks-check.mjs for replay traces and node src/fit-test.mjs for animated vertex registration. See src/film.sh for capture. Local intermediate files are in local/. The identity hashes cover the canonical assets before baking. Never rerun a paid job for recovery. Revisions belong in fresh folders with new evidence. Retain the original sealed package.

Approved publication and operator visual acceptance are separate. John has authorized the live update. Artistic sign-off remains open.
