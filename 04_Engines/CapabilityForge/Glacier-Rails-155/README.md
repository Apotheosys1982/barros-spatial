# ALPINE 1.5.5 · Glacier rails

[Play the browser release](https://alpine-supernova.netlify.app/?rails=155)

Select Expert pace and Expert duel for a fresh computer race. Watch again repeats its recorded commands. Exit to the menu and choose Expert duel to race again. Expert film is a repeatable solo showcase. Player Versus is separate. The two heelside grabs are Melon (lead hand) and Stalefish (trailing hand).

## Engineering notes

The previous expert inputs predated the heel grips. The solo showcase now uses the existing grips for either athlete. The duel planner in lab/src/duel.js independently chooses steering targets, tuck thresholds, line, pop timing and tricks. Each rider considers the other's position before the 120 Hz physics step. Finish time and gate penalties decide the outcome. Playback uses the recorded commands, so seeking doesn't reroll the run. The precomputed challengers.json is a regression fixture only.

Avalanche Crown has two 50-50 rails over the Glacier Divide from 1,230 to 1,470 m. Ride onto the gold or blue cap to lock. Steer outward or jump to exit. Braking remains intentional. The physical contact line and rendered surface both use lab/src/grind.js. Old saves and runs use their original simulation, including the legacy guard and speed rule. Start a new run to use the rails.

The rider confirmation gesture prepares suspended audio. The menu stages the selected course, rival, grips, saved ghost and films. Changing selection discards obsolete work. Nothing is submitted to score storage during preparation. The visible frame uses cached outer snowbanks and exact riding terrain. One prepared selection is retained. Very quick starts can still need synchronous preparation.

## Reproduce

Use the existing neighboring CapabilityForge, GameAudioForge, ReplayForge and MotionForge checkouts, Chrome and the MF-ALP-012 Node dependencies. From this directory run the following.

```sh
node src/sim.mjs
node src/expert.mjs
node src/build.mjs
for t in crown-test continuity heels-test pad-test overlap rail-tests glacier-view mobile-pad regression switch-test
do
  node src/$t.mjs || exit 1
done
node src/opening.mjs . repeat
```

The baseline for src/opening.mjs is ../Continuous-Air-154. The test measures time to the first animation callback after a click with 2.25 seconds of menu dwell, then 52 frame intervals in desktop Chrome. It does not measure phone hardware, first pixel presentation, or cold asset download time. Use proof/BLACKBOX.json for deployment evidence and limitations. Only the web directory is distributable under the standing ALPINE Netlify authorization.
