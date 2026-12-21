# WHITEOUT · Kestrel Station · Ridge
**RF-GAME-014C · BARROS Spatial · RenderForge V2 · interactive profile 1.2.0**

[Play](https://barros-whiteout.netlify.app/) · [Pinned Netlify deployment](https://6b2546ee9fc53a1f64e37d9e--barros-whiteout.netlify.app/) · [Gameplay clip](proof/Ridge.mp4)

**Continue from Whiteout-Ridge.** The local project is under `BARROS-Spatial/04_Engines/RenderForge/`. Preserve all three releases and work in a fresh extraction of `WHITEOUT-source.zip`. The private handoff includes the reference art. Only the five files in `public/` belong on the website.

## How we got here

| Checkpoint | What changed | Standalone bytes |
|---|---|---:|
| 014 · Whiteout | Original snowy alpine station, indoor and outdoor traversal, seven drones, relay puzzle, checkpoints, difficulty, desktop and landscape touch play | 4,061,622 |
| 014B · Whiteout-Burst | Recorded snow and shot audio, three-round bursts, swept projectiles, orange flash, hot sparks, double-tap firing and swipe zoom | 4,337,530 |
| 014C · Whiteout-Ridge | Rebuilt the first-person view from the supplied frames. Added black armor, revised glove, cyan 36-count display, animated reload, rightward brass and circular 2× zoom with a fixed white dot | 4,489,154 |

**Design intent.** Treat the operator's screenshots as the visual benchmark. Frames 2–5 show reloading. Frame 6 shows zoom. Frame 9 shows hip fire. A missing thumb and then a wide thumb were rejected. Keep the relaxed four fingers and thumb, black bracer and edge highlights. ImageGen masters, reviews and rejected poses live in `ridge/`. The runtime projects four views onto shallow meshes. Pose cuts remain visible. This is a fixed-perspective effect without a full finger rig.

## Play and modify

Power FEED, cross the sill, link EAST → NORTH → WEST, restore all seven drones and finish at UPLINK. On phones, use landscape fullscreen or launch from the Home Screen. Left drag moves, tap throws a grenade, flick up toggles zoom and flick down reloads. Right drag looks. Double-tap fires a burst. Hold the second touch to repeat while steering. Hold two fingers still to pause. On desktop use WASD, mouse, Q or right click for zoom, R to reload, Shift+R for checkpoint and Esc to pause.

- `plan.json` holds coordinates, lights, patrols and puzzle order. `station.js` supplies shared solids for rendering, collision and baking. `valley.js`, `fir.js` and `surface.js` supply the terrain, forest and material detail.
- `native.mjs` caches the C++17 static lighting bake by source and input digest. `render.js` and `lib/hdr.js` use Three.js WebGL2, a half-float HDR target and up to 4× MSAA. Engine modules are local snapshots.
- `game.js` owns progression and timing. `mobile.js` owns gestures and fullscreen. `lib/player.js`, `lib/collision.js`, `rounds.js` and `nova.js` handle movement and contacts. `ridge/view.js` and `ridge/mix.js` drive the foreground. `sound.js` mixes synthesized cues with CC0 recordings by xkeril and johanwestling. See `foley/sources.json`.

## Reproduce and check

From the unpacked handoff root, use Node 22, npm 10 and Chrome. A fresh lighting bake requires clang++ with C++17. FFmpeg is needed for the clip. With a primed cache, npm ci also accepts --offline.

```sh
unzip -q WHITEOUT-source.zip -d work
cd work
npm ci --no-audit --no-fund
npm run build
cmp WHITEOUT.html ../WHITEOUT.html
npm test
node collision-test.mjs
node phone.mjs
node run.mjs --phone
node run.mjs --challenge
node web.mjs web-dist
```

**Recorded results.** A clean rebuild reproduced the native field and HTML byte for byte and completed the offline mission. Chrome touch emulation finished with seven drones restored, 21 shots and zero context losses. Live gesture checks covered zoom, burst, reload, pause and rotation. The 6-second desktop samples on Apple A18 Pro measured 60.00 FPS at 720p and 59.01 FPS at 1080p. P99 frame times were 16.8 and 33.3 ms respectively. Physical-phone and sustained performance remain unverified.

**Integrity and next review.** The five web files total 4,596,361 bytes. All 25 BLACKBOX file hashes and five web hashes matched at handoff. See `BLACKBOX.json`, `proof/hosting.json`, `proof/clean.log` and `proof/ridge-frames.json`. The historical Solstice check flagged one changed shared registry file, `03_Registries/capabilities.json`. Keep that exception separate from the game hashes. The operator gave positive feedback. Formal on-device visual and audio review remains open in `scope.json`. Check the glove transition and mobile frame pacing first.
