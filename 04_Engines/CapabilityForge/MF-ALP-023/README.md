# ALPINE 1.4.0 · MF-ALP-023

Released to [Netlify](https://alpine-supernova.netlify.app/) and the desktop ALPINE.app, build 13. The prior desktop application is retained in ~/Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-022. The preceding source release stays in MF-ALP-022.

## What changed

- Playback previously stopped on the last frame with no visible completion state when the player had hidden the controls. Expert films and recorded runs now show results with Main menu, Watch again and Review finish. Review rewinds four seconds and restores the timeline. An incomplete recording reports that the replay ended. Autopilot has a completion screen as well.
- Big Air's moving terrain grid was resampling the two crevasses as the camera advanced. The new grid anchors rows at fixed metre intervals and preserves the viewing distance. Terrain contact and shadows follow the revised grid. Screen-space filtering softens the ice bands.
- Riders can jump or go around 18 striped foam hurdles on ordinary snow across the five courses. A distance prompt changes to a jump cue. A miss briefly blinks the rider and displays Clipped hurdle. Reduced motion keeps the text and skips the blinking. No crash, stun, speed deduction or score penalty. Revision 7 replays reproduce the encounters from controls. Earlier revisions retain their original course without hurdles.

## Reproduction and evidence

Run from this directory with the existing lab dependencies. For a source rebuild run `node src/sim.mjs`, `node src/expert.mjs` and `node src/build.mjs` in order. For checks use `node src/hurdle-test.mjs`, `node src/air-test.mjs`, `node src/clearance.mjs` and `node src/ice.mjs`. Run each of src/review.mjs, src/check.mjs and src/air-view.mjs with Node and the argument web, app or live. The app target exercises the packaged web resources in Chrome. Publishing is a separate release decision.

- [Finish](proof/live-expert-end.jpg) and [personal replay](proof/live-personal-end.jpg) in the [live checks](proof/live-review.json). Each target tested the end of all five films, a player replay, a prior recording and autopilot. The film checks seek near the end and play through the boundary.
- [Hurdle](proof/live-hurdle.jpg) and [jump](proof/live-cleared.jpg). [Simulation checks](proof/hurdles.json) covered 576 approaches and 13 legacy recordings. The revised experts cleared 17 and bypassed one while hitting all gates. [Ramp trials](proof/ramps.json) covered 344 cases.
- [Ice measurements](proof/ice.json) cover 362 samples across both gaps. The number of index changes fell from 200 to zero, with maximum measured positional drift below 0.004 mm. Geometry stability does not guarantee that no aliasing is visible on every display. See [first crossing](proof/live-gap3-director.jpg) and [second crossing](proof/live-gap10-reverse.jpg).
- [Deployment](proof/deploy.json) and [bundle hash](proof/live.sha256). Desktop signature verified locally. Tests used headless Chrome including emulated touch on macOS. Physical iPhone behavior, sustained frame rate and artistic approval remain unverified.
