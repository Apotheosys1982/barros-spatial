# ALPINE 1.2.1 · Tap to tuck

[Play ALPINE](https://alpine-supernova.netlify.app/) · [Offline copy](web/index.html)

A brief tap and release on the left half toggles tuck. The next contact can be a hold or a steering drag, even if it starts on the left. Lift to center steering. Tuck stays on until another tap. The speed display shows TUCK. Pull down and hold to brake, then lift or return the thumb to its previous height. The right trick pad is independent. W and Up still toggle tuck on a keyboard.

## Input rules

Only a released left press lasting at most 260 ms and staying within 10 CSS pixels of its start counts as a tap. Crossing that threshold once rules out a tap even if the finger comes back. The steering pointer keeps capture while crossing the screen. Cancellation, losing capture and pausing clear steering without creating taps. The brake threshold is 10.5% of screen height, clamped between 42 and 70 CSS pixels. A shorter release threshold avoids flicker. Tuck and the existing race records keep their storage namespace from 1.2.

## Verification

Run node src/build.mjs and node src/check.mjs in this directory. The other check targets are app and live. The test uses Chrome touch emulation at 390 × 844 and 844 × 390 with an independent trick finger. Physical device feel remains unverified. The change is isolated to the inputs, HUD and control guide. The preserved 1.2 desktop bundle is under Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-014.

[Web folder](proof/web.json) · [Desktop resources](proof/app.json) · [Live site](proof/live.json)
