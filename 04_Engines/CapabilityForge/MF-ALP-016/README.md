# ALPINE 1.2.2 · Unobstructed replay

[Play online](https://alpine-supernova.netlify.app/) · [Offline copy](web/index.html)

Open Expert film or a saved replay. Swipe up on the picture to slide both toolbars out of the frame. Swipe down to restore them. The same gestures work with mouse drags, and ↑ and ↓ are keyboard shortcuts outside form controls. Escape always closes the film. The toolbars return when a new film opens.

A single vertical stroke of at least 36 CSS pixels, with vertical displacement greater than 1.25 times horizontal displacement, triggers the gesture on release. Slider, menu and button interactions keep their normal behavior. Hidden controls are inert. The in-game reduced motion option and the system preference disable the slide animation.

## Verification

Run node src/build.mjs and node src/check.mjs. The app and live arguments check the installed desktop resources and the public Netlify URL. Chrome tests use touch emulation in landscape and portrait and a desktop mouse. The tests measure the two toolbar rectangles, paused frame position, camera and speed, continued playback, cancellation, orientation changes, film reopening, keyboard restore and gameplay tuck. A physical phone was not tested. The prior 1.2.1 app is preserved under Library/Application Support/BARROS/ALPINE-frozen-MF-ALP-015.

[Local results](proof/web.json) · [Desktop results](proof/app.json) · [Netlify results](proof/live.json)
