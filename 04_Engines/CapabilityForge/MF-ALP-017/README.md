# ALPINE 1.2.3 · Clear sightlines

[Published snapshot](https://6b2853603779f2e9383b8d2c--alpine-supernova.netlify.app/) · [Offline copy](web/index.html)

The race HUD groups speed, stance, gates, time and race gaps at upper left. Trick and pass feedback appear at lower left. The ride layer uses translucent text without panels, preserving the center of the screen. Pause and camera controls retain 44 CSS pixel minimum heights.

The director dipped below the bank just after Switchback Ridge landing 3 at tick 1898. The camera now checks the course surface at its position and along its sightline. The correction acts along course vertical and preserves the focus point. Input, scores, replay data and rider trajectory are unchanged.

## Checks

Run node src/clearance.mjs old and node src/clearance.mjs to compare MF-ALP-016 and this build. The test samples director camera height at 120 Hz across four expert runs at 844 × 390 and 390 × 844. Heights refer to the analytic snow surface. The browser check sampled the actual rendered scene after all 72 landings and at the old landscape minimum for each course. It does not cover every camera path or physical phone.

Run node src/build.mjs and node src/check.mjs. The app and live arguments target the desktop resources and public site at release. Chrome tests cover layout, autoplay, taking control, pause, versus, tuck and swiping a spin. The previous desktop app remains under Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-016.

[Before](proof/before.json) · [After](proof/after.json) · [Local](proof/web.json) · [Desktop](proof/app.json) · [Published](proof/live.json) · [Landing samples](proof/landings.jpg)
