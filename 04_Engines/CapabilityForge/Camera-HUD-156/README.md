# ALPINE 1.5.6 · Camera HUD

[Browser](https://alpine-supernova.netlify.app/?hud=156) · [Public player](https://github.com/Apotheosys1982/alpine/releases/tag/v1.5.6) · [Physics and race changes](../Glacier-Rails-155/README.md)

John requested a visible Perfect pop notification and the replay cameras during live rides. The timing cue previously shared the steering thumb area. It now occupies a separate, non-interactive top-center position. A successful pop takes precedence over navigation messages.

Tap the camera icon below Look back, or press C. The run pauses while the chooser is open. The twelve choices include overhead and side tracking. Pausing while choosing is an implementation decision. During autopilot, changing camera keeps the guidance active. Reverse and cinematic angles can hide upcoming obstacles. Chase is the forward riding view. The replay director keeps its paired camera when appropriate. Competitive and Side by side can frame a single rider without spawning another.

## Recovery

Keep the 1.5.4 archive sealed. Recover the ALPINE profile with the root quickstart into a separate workspace and overlay the selected private source revision in its original numbered directory layout. Camera-HUD-156 is the current source. Glacier-Rails-155 is its direct predecessor. The original binary inputs remain shared. The numbered archive and its historical manifest cover the baseline only.

From the selected version directory with the sibling Continuous-Air-154 hydrated, restore the unchanged build inputs on macOS using the following commands in a fresh development checkout.

```sh
mkdir -p local proof web
cp -cR ../Continuous-Air-154/assets .
cp -cR ../Continuous-Air-154/lab/atlas ../Continuous-Air-154/lab/control ../Continuous-Air-154/lab/references lab/
cp -c ../Continuous-Air-154/web/*.jpg ../Continuous-Air-154/web/*.png ../Continuous-Air-154/web/*.mp4 ../Continuous-Air-154/web/THREE-LICENSE.txt web/
ln -s ../MF-ALP-012/node_modules node_modules
node src/sim.mjs
node src/build.mjs
node src/rail-tests.mjs
node src/hud-test.mjs
node src/mobile-pad.mjs web
node src/switch-test.mjs
node src/regression.mjs
```

Keep sibling MotionForge, ReplayForge and GameAudioForge paths. Use the archived dependency versions and Chrome. The public ZIP includes all player files for offline play. No editable meshes are added to public distribution. See proof/BLACKBOX.json for the digest and limitations. Hardware iPhone testing is pending. The locally installed desktop application was left in place.
