# ALPINE · Avalanche Crown

[Play 1.5.0](https://alpine-supernova.netlify.app/?crown=150) · [Play offline](web/index.html) · [Watch the race films](Review.html) · [Route and elevation](proof/Trail-Guide.png) · [Qualification](proof/Performance.md)

Choose a rider, then **Avalanche Crown**. It is trail 6 because ALPINE 1.4.0 already included Big Air. The gallery remembers subsequent choices. Choose **Expert** under Pace to reveal **Expert duel** beside **Expert film**. The duel plays two different runs with the same terrain, clock and rules. Swipe up or down on the picture to hide or restore the camera controls. **Versus** races your chosen athlete against a computer and supports a personal-best ghost.

## Riding the mountain

| Sector | Start | What to watch for |
| --- | ---: | --- |
| Summit Overlook | 0 m | Wide snow, a first optional kicker and a clear line to the valley |
| Serpent’s Spine | 405 m | Shortening switchbacks and alternating gates |
| Glacier Divide | 1,070 m | Cross the opening gap and choose a lane before the split. The narrower right line offers two boost pads. |
| Thunder Basin | 1,630 m | Three increasing jumps. Keep well left of the gold bands for the grounded route. |
| Timberfall | 2,360 m | Forest shadows, broken rhythm, clearings and a steepening descent |
| The Crown Drop | 3,300 m | Accelerate to the 3,700 m lip. One jump press on gold adds 0.35 s to the 5.10 s flight. |
| Victory Runout | 3,910 m | Cross the checkered plane, then let the rider brake. Skip finish goes to results. |

The 65 m cliff is part of the 967 m net descent. The grade underneath the vertical break, the snow surface and the ballistic trajectory have separate functions. The chase camera stays behind the rider while airborne. The director can use other angles in films. The player chooses Crown tricks. The game assists gap launches and prevents new hops in the last 75 m to keep the finish grounded. Steering and speed control remain live to the stripe. On other trails a nearby lip may still launch before the stripe.

## Distance and records

The race coordinate is horizontal progress down the course. Carving and elevation affect speed along that axis. Actual board travel varies by line. The previous edition displayed and timed 2,115 m on all five courses.

| Trail | Metres | Jumps | Gates | Change |
| --- | ---: | ---: | ---: | --- |
| Phantom Basin | 1,920 | 16 | 45 | Earlier finish above the last two park lips |
| Kestrel Pass | 2,030 | 17 | 48 | Runout following the ridge descent |
| Switchback Ridge | 2,115 | 18 | 66 | Original race geometry |
| Supernova Park | 2,240 | 19 | 53 | Extra kicker and exit gates |
| Big Air | 2,325 | 15 | 45 | New final launch, boost lane and landing gates |
| Avalanche Crown | 4,000 | 10 | 42 | Seven-sector endurance course |

Crown is 72% longer than the longest revised trail and 89% longer than the old maximum. Replay revisions 2–7 retain their own timing rules. New runs use revision 8. Time-trial ghosts on changed routes use new storage keys. Old records remain stored on their original browser origin. Switchback retains the old time-trial key. Freestyle highs remain keyed by trail and pace. Local files and the public origin can have different save stores. A saved film is a recorded input tape and can be imported through **Open run**. Expert duels replay authored computer runs rather than rerolling a race.

## Rebuild and verification

Use this isolated directory and the existing MF-ALP-012 node_modules link, local MotionForge, GameAudioForge and ReplayForge engines. Keep lab/atlas, lab/references, lab/control, assets and web media intact. Build in a copy. Run the following from that copy.

```sh
node src/sim.mjs
node src/expert.mjs
node src/build.mjs
node src/crown-test.mjs
node src/envelope.mjs
node src/mobile.mjs
node src/regression.mjs
node src/course-card.mjs
```

The local desktop staging script expects an existing unmodified 1.4.0 launcher and an unused destination. It preserves the original. The desktop test uses the bundled HTML in offline Chrome. Run the sustained session separately with node src/soak.mjs. Run bash src/films.sh separately for offline capture. The MP4s use the game renderer and a fixed tick schedule with the watermark and an offline mix of the game audio. Frame rate of an export is independent of live performance.

[MotionForge finish contract](../../MotionForge/FinishForge/README.md) · [Measured lengths](proof/lengths.json) · [Trial data](proof/trials.json) · [Crossings](proof/envelope.json) · [Live mobile checks](proof/live-smoke.json) · [Netlify deployment](proof/deploy.json)

Version 1.4.0 remains available in the previous mission folder, the original ALPINE.app and the GitHub v1.4.0 release. The operator approved Netlify distribution separately. Visual acceptance remains open. The live endpoint and desktop bundle contain the runtime only. The source and verification archives stay local.
