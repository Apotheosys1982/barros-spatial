# WHITEOUT • Kestrel Station
RF-GAME-014C • BARROS Spatial • RenderForge V2 interactive profile

[Play online](https://barros-whiteout.netlify.app/) or open WHITEOUT.html in desktop Chrome. A browser with WebGL 2 and floating-point color buffers is required. The HTML has all runtime data. The hosted launch package adds a Home Screen manifest and three icons. For offline play save the HTML locally. The installed link alone does not guarantee cached offline availability.

## Mobile
Rotate to landscape. Tap Start Mission. If fullscreen is unavailable, install the web app from the browser. In Safari, tap Share → Add to Home Screen, enable Open as Web App and launch the icon. The OS can retain system indicators.

- Drag anywhere on the left to move. Lift to stop. A quick upward flick and release on this side toggles zoom to a circular 2× view and back. A quick downward flick reloads after firing. Tap there for a pulse grenade with a 2.4 second cooldown.
- Drag anywhere on the right to look. A single touch never starts firing. Double-tap for three rounds. Hold the second touch and steer to repeat bursts, then lift to finish the current burst. Hold two fingers still for 650 milliseconds to pause. The pause screen shows the objective.
- Approach the glowing FEED station, cross the orange sill, then visit EAST, NORTH and WEST. The game handles jumps and links. Reconnect all seven drones and return to UPLINK. The rings brighten at your next destination.
- A gesture stays on its starting side even when the thumb crosses the middle. Movement of 9 CSS pixels cancels the tap. Taps expire at 330 milliseconds. A canceled pointer never fires.

## Desktop
Move with WASD and aim with the mouse. If pointer lock is unavailable drag the scene. Left click or F starts a three-round burst. Hold for repeated bursts. right click or Q focuses, G triggers a pulse grenade, Shift sprints, Space jumps and E connects. P or Escape pauses, R reloads, Shift + R restores a checkpoint. Checkpoints last for the session. The three difficulties change drone durability, attack cadence and suit damage.

## Reproduce from the private source ZIP
On the tested Apple machine use Node 22, npm 10, Chrome, Python 3, and a C++17 clang compiler for rebaking. FFmpeg with libx264 is needed only for movie export. Extract to a fresh folder and run the following there.

```sh
npm ci --offline --no-fund --no-audit
npm run build
npm test
node phone.mjs
node collision-test.mjs
sh clip.sh
node standalone.mjs
node run.mjs --phone
node run.mjs
node run.mjs --challenge
```

The offline dependency restore requires a primed npm cache. With an empty cache, use npm ci with registry access. The lock pins Three 0.187.0, esbuild 0.28.2 and playwright-core 1.65.2. Move assets/field.bin aside to force a native rebuild. Run sh qualify.sh on macOS for the scripted film and two separate real-time motion samples. Use node web.mjs in an empty output directory supplied as an argument to build the hosting bundle. This command does not publish. The desktop route uses fixed simulation steps, keyboard events and driven camera angles. The mobile route submits synthetic pointer events to the game and uses automatic jumps and links. The separate phone test dispatches multi-touch via Chromium and checks pointer capture, cancellation, centering and rotation. The standalone test substitutes browser capabilities. Neither substitutes for a phone in hand.

## Architecture and reuse

The data path runs from ImageGen source art and plan.json through the geometry kit, SurfaceInk materials and the native field baker into WebGL 2, then through the foreground pass and the HDR display transform. The test scripts operate the resulting HTML.

- plan.json supplies metres, world Y up, positions, light inputs, relay order and random seed. station.js exports the shared static solids for the visible station, native export and collision. weather.js adds detail. Moving the building itself also requires retuning authored dressing, collision proxies and scripted routes.
- native.mjs emits float32 lights and triangles for lib/bake.cpp. A content key checks the compiler source, exported proxies and parameters. The 36 × 10 × 22 RGBA8 field models static indirect light from simplified solids. The density and transforms also appear in render.js and must remain aligned. The moving gate, small props and dynamic effects have no live bounce. One static local environment capture supplies floor reflection.
- lib/hdr.js retains the RenderForge half-float target, negotiated MSAA and display transform. surface.js derives material-specific detail and packed channels. valley.js and fir.js batch the seeded forest into spatial cells, with fewer folded branches outdoors at distance. The hall prewarms textures and shader programs on approach. This is GPU preparation of embedded data. Local Gaussian falloff is used for grounding and snow. A trained splat environment was unnecessary for the route.
- lib/player.js and lib/collision.js supply fixed-step movement. The CharacterForge wrist pose driver is in lib/pose.js. game.js manages the controls, progression and bot simulation. sound.js mixes real field recordings with the synthesized station cues and ambience. nova.js handles the fictional area pulse. mobile.js owns the split gesture surface and fullscreen lifecycle.
- ridge/view.js projects four ImageGen masters onto indexed depth shells for a fixed first-person perspective, with the returning hand separate. ridge/mix.js aligns the wrist between poses. The black finish comes from linear material shading across the locked plate art. Each shell inherits the lighting of its capture with zone and flash modulation. This is a keyed perspective animation with visible cuts, especially when the view rotates upright. It has no free-orbit reconstruction or continuous finger rig.
- The pose is separate from the 36-count gameplay state. The display atlas updates per shot and each hip shot emits one spinning brass mesh. After the last round or a reload request the active burst finishes, the reload plays for 1.36 seconds, then holding fire resumes. The optical mode draws a circular overlay at half screen height and uses half the base tangent of the field angle. It leaves the white dot in the center. The charging pool is still internal.
- Use sh clip.sh after building for 109 recorded game frames and a cue-synchronized audio mix. It writes proof/Ridge.mp4 at 30 simulation steps per second. This is a presentation capture and does not measure FPS. The previous proof/demo.mp3 is a separate mix preview from the parent release.
- To vary the patrol, move one enemies entry in plan.json and rebuild. To change the setting, modify a light entry and confirm the native key changes. Rerun the movement, interaction and visual tests at native and balanced profiles. Inspect the low-light interior and bright snow separately.

## Provenance and boundaries
The supplied reference frames guided the perspective and generated artwork. Their local copies are private review evidence. The service drones, station, encounter layout and effects are original. The sky, station concept, fir texture and foreground artwork came through ImageGen. Earlier BARROS surface work and V2, MotionForge, CharacterForge and GameAudioForge code are retained as local source snapshots. The inactive ring and rejected concept studies remain in local evidence only. Three.js licensing is embedded in the application. The source package includes private stage references. Publish only the five-file web bundle. No certification or artistic approval is implied.

## Burst revision
The parent application remains in Whiteout. The previous release lives in Whiteout-Burst. The current fork is Whiteout-Ridge. Desktop and touch use the same scheduler. Rounds move through the simulation and sweep the interval since their previous update against MotionForge shapes and moving drone volumes. The geometry check also covers fixed opaque station detail. The drone volume is a sphere, the player collision shell is simplified, and small foliage, snow particles and translucent glass are not individually simulated. Impacts generate short pooled white and yellow streaks. The orange sprite is an original ImageGen effect, packaged as assets/fire.webp. Rebuild instructions use the embedded PCM banks and need no sound downloads.

## Sound credits
- [Footsteps on snow (clean) by xkeril](https://freesound.org/people/xkeril/sounds/611277/) supplied six snow contacts.
- [Outdoor recording by johanwestling](https://freesound.org/people/johanwestling/sounds/377786/) supplied three transients.

Both sources carry [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Adaptations from the high-quality MP3 previews include trimming, EQ, layering, pitch and fades. The offsets, file digests and sample format are in foley/sources.json. To regenerate, use python3 foley/compile.py DIR with those two original preview files named by numeric ID and .mp3 in DIR. The recipe uses FFmpeg and little-endian PCM. The indoor floor uses a separate synthesized sound. A short example from actual mission cue timings is saved locally as proof/demo.mp3.
