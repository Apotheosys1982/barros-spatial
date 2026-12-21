# WHITEOUT — Beyond the Ridge
RF-GAME-015 • BARROS Spatial • RenderForge V2

Open WHITEOUT.html in a WebGL 2 browser with floating-point render targets. All required runtime data is embedded. Use the same file path and browser for saved runs. Storage can be unavailable for local files or private browsing. The in-memory checkpoint still works in that case. New run discards progress. A successful final transmission clears the save.

## Controls

* Walk with WASD, look with the mouse, sprint with Shift, jump with Space. Use E when a prompt appears. Press Esc to pause and Shift + R to retry.
* On a landscape touchscreen drag left to walk and right to look. A quick left-side swipe up uses the nearest available object or toggles 2× zoom. The sill jump is automatic. Hold both thumbs still to pause. The touch guide covers the other gestures, swapping sides and sensitivity.
* On devices without browser fullscreen, launch as an installed web app from a compatible host. A downloaded HTML file on iOS may open in a previewer. No hosting is bundled.

The route diagram in Map.svg reveals puzzle solutions. The end condition is a final transmission. The three field logs are optional and restore suit power. The platform is one-way.

## Rebuild and inspect

Use Node 22, npm, Python 3, a C++17 toolchain with clang++, local Chrome and ffmpeg with ffprobe. Run these in the extracted folder.

```sh
npm ci --no-audit --no-fund
node build.mjs
node map.mjs
node context.mjs
node run.mjs
node run.mjs --phone
```

A warm npm cache allows npm ci --offline. The shipped game needs none of the build tools. Removing assets/field.bin in a disposable copy forces native.mjs to bake the Kestrel field again. Run python3 package.py followed by sh clean.sh to compare the rebuilt field and single-file game byte for byte, then replay the desktop campaign in isolation. The archive carries the input sources and art history. Archive timestamps can differ.

Run sh qualify.sh for a longer suite with the video, local persistence tests, phone emulation and rendering benchmarks. For just the movie use sh film.sh. Run captures sequentially since they write shared proof files. The film is an uninterrupted automated route with fixed time steps and an event-timed offline audio mix. The fast debug flag skips most draws and cannot measure frame rate. The mobile route uses synthetic pointer input with a simulation clock. phone.mjs and context.mjs also send browser touch events against wall time.

## Extension points

* plan.json and station.js define the opening. route.js owns the additional objective IDs, sockets, thresholds, optional logs, spawns and recovery points. Positive X is east, negative Z is north. Dimensions are metres. Reserve IDs 20–22 for logs. Version the save key when reordering steps.
* interaction.js selects a nearby active object in the horizontal plane. game.js supplies the same selection to HUD and swipe dispatch. gestures.js owns pointer lifetimes. The journal only stores progress, difficulty, elapsed time, recovery data and optional discoveries. Reload restores a checkpoint rather than the exact pose or partial phase damage.
* campaign.js connects the scene to the director through callbacks. It advances the lift, gates, heat cycles, one-shot patrol events and Custodian. encounter.js runs individual states. Reconfigure the seven resident slots when a new wave starts. Wrecks retire with the old pool.
* land.js creates the four new render groups and registers collisions. Pair floor changes with ridgeHeight and checkpoint positions. Preserve the artwork and reviews in ice. A changed prominent asset needs a new review. Earlier edition notes and tools are provenance, not release instructions.
* Development in the full lab can use sh preserve.sh. It requires sibling builds and the parent verification tools. The portable build and qualification scripts do not require the lab tree.
