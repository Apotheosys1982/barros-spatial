# ALPINE 1.2 · Long runs

[Play on Netlify](https://alpine-supernova.netlify.app/) · [Offline build](web/index.html) · [In-engine Switchback Ridge film](proof/ALPINE-Expert.mp4)

Choose either rider, confirm, then swipe the course photo or use the arrows. Each of the four trails now spans 2,115 downhill metres, with 18 kickers, 21 boosts and 16 paired banks. Race through 66 gates at Switchback Ridge or 51 gates elsewhere. Freestyle and Free Descent have the same features without gate penalties. Free Descent continues beyond the finish.

Tap Tuck or press W or ↑ once for speed and again to relax. Brake remains a held control. The selected stance survives tricks and pause. Use the arrows or drag outside the trick pad to steer. With a second finger on the pad, tap to jump or draw a trick. Swiping a trick also initiates a jump, or queues it at the lip when a jump is close. Link gestures during the approach or early flight.

| Swipe | Keyboard | Action |
|---|---|---|
| Up or down | Z or X | Front or back flip |
| Left or right | Q or E | Spin. Repeat the swipe before rotation for 720° if airtime permits. |
| Diagonal left or right | G or F | Weddle or Indy |

A short hop limits rotation. Freestyle rewards clean landing streaks. Time Attack and Versus maintain new personal records for the longer runs. Previous records remain in their original storage, and exported prior runs load through Open run.

## Expert line

**Ride with autopilot** starts an Expert practice run on the selected course. Steer or press Take control for manual riding. Practice never sets a record. **Expert film** plays the same input tape with a timeline, slow motion, camera override and export. Both use the selected rider, Mountain surface and Expert pace. The director selects shots at takeoff, holds through landing and returns to chase. Use Reduced motion to stay in chase. Race cameras stay manual.

| Trail | Time | Gates | Boosts | Braking |
|---|---:|---:|---:|---:|
| Switchback Ridge | 71.06 s | 66/66 | 21/21 | 0.47 s |
| Kestrel Pass | 62.38 s | 51/51 | 21/21 | 0 s |
| Phantom Basin | 67.22 s | 51/51 | 21/21 | 0 s |
| Supernova Park | 61.68 s | 51/51 | 21/21 | 0 s |

[Recorded inputs](lab/src/expert.json) drive the same simulation at 120 Hz. [Planner](src/expert.mjs) uses steering, speed, line error and distance to the next target to decide when to brake. [Measured landings](proof/expert.json) include 18 per trail. The movie is rendered offline at 30 fps with game audio. It is not a performance benchmark.

## Reproduction

Use the existing node_modules and BARROS engines from MF-ALP-013. Run node src/sim.mjs, node src/expert.mjs, node src/build.mjs, node src/verify.mjs, then node src/check.mjs. The course thumbnails are unmodified captures of existing game assets using src/frames.mjs with shots ridge2, kestrel1, basin0 and park5. No new character generation. For cinema run bash src/film.sh then bash src/mobile-film.sh. Launch and deploy scripts are one-time release actions.

[Physics](proof/rules.json) covers 72 course, athlete, pace and mode combinations, 32 bank sides, eight trick combinations and a previous 705 m replay. [Offline](proof/app.json) and [production](proof/live.json) use Chrome touch emulation at 390×844, 844×390, 1280×800 and 375×667. A real device and a sustained frame rate test are outside these results. The previous desktop bundle is preserved in Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-013.
