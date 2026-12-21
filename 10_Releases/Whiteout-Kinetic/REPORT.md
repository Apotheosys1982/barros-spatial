# WHITEOUT · Kinetic | RF-GAME-014D

Private review build for Kestrel Station. The previous Netlify package remains pinned. No deployment was performed. The latest local game, footage, inspection gallery and source each stand alone. Use README.md to rebuild or change them.

## Changes visible in play

The mirrored thumbprints are SVG guides. They measured 77.2 × 100.0 CSS pixels at 844 × 390, with a 72% resting opacity, dark edge shadow and independent 55 ms fade on contact. Lifting brings the corresponding print back over 220 ms. Zoom reduces idle opacity to 50%. The active areas still occupy the full halves. Chrome tests covered crossovers, release of either side, focus loss, simultaneous steering and movement, canceled sustained input, the centered dot and fullscreen. The single touch alternative, slower taps, mirroring and adjusted sensitivity have additional recognizer tests. Physical device testing remains open.

Three simulated contacts now land in a small group. In the gate test all three contacts were distinct. The centered white dot stays fixed. A fictional amber cell, rotating iris and blue pulse now move on their own timelines. The display and sound follow the transfer event. Interruption tests paused the timeline, rejected a conflicting action and verified recovery. Ridge’s projected glove remains a limited set of poses. Fingertips do not individually flex around the cell, and the lighted ring can appear flat or merge with it during docking. Review the 30 fps cycle and the phone gallery at actual scale.

Seven drones share a stage signal, a limited action cadence and recovery windows. Each has its own tempo, drift direction and reaction. A close encounter has a visible windup, a brief plasma arc and recovery. Damage alters sensor emission and motion, adds fracture art and electrical effects, then hands the body to Rapier. Faults develop quickly inside one burst. Staged shots in the gallery slow the transitions for review. The deterministic test compares event order and state changes. Spark directions, noise and pixels can vary.

Rapier advances at 60 Hz with one rounded collision body per disabled drone. Static shapes come from station and terrain proxies, including the gate. The player pushes wrecks without being blocked by them. The separate seven-body test saw seven bounces and seven sleeping bodies. The first body moved 0.87 scene units during repeated contact and stopped at the wall. The phone route ended with seven sleeping wrecks. The collision approximation can leave a fin partly embedded in the ground. Visual fragments do not create extra bodies. The peak test filled 112 spark slots and ten plasma slots. Synthesized cues have a 32-voice limit. The recorded banks are unchanged. Runtime panning and volume respond to listener position, and the archived film uses a mono cue remix.

## Cost and evidence

All measurements are local Chrome 159 running on the Mac, which reported an Apple A18 Pro Metal renderer. Frame intervals are browser timestamps. Balanced mobile emulation is a separate check. No phone frame rate or thermal guarantee follows from these runs.

| Trial | 720p | 1080p |
|---|---:|---:|
| Ridge, 12 s |59.92|59.59|
| Kinetic, 12 s |59.75|59.75|
| Kinetic, 65 s |59.94|59.91|
| Sustained p95 interval |16.7 ms|16.7 ms|
| Sustained intervals above 33.34 ms |2|1|

The matched and sustained tests travel the approach, jump, turn, zoom and trigger bursts on Story. The roughly 60 Hz ceiling limits inference about headroom. Both long tests ended in play with no recorded WebGL errors or context loss. Browser heap readings omit GPU and system allocations. The scripted mission test separately includes control and driver overhead.

The 1080p standard mission completed with 7 wrecks and two jumps. Chrome delivered 58.80 scripted frames/s with a 16.8 ms p95 interval. This driver waits for a browser frame before advancing the game one fixed 1/60 s step. It includes automation overhead.

The playable grew from 4,489,154 to 6,423,375 bytes. The five-file phone package totals 6,532,109 bytes. Embedded gzip reduced Rapier's WASM from 3,082,103 to 1,175,669 bytes before base64. The packed payload was decoded and compared against the original module. This saves 2,541,912 inline bytes versus embedding that same WASM uncompressed. It adds startup decompression and temporary memory. The two new WebP files total 83,524 bytes. The editable source, capture files and study images are separate from runtime costs.

## Reproduction and corrections

The clean run extracted the source in a new temporary folder, installed from the local npm cache, regenerated native lighting and reproduced both hashes before winning offline. The cache and compiler are prerequisites for that offline rebuild. The playable has no such requirement. The original environment modules, light field, recorded banks, foreground textures and shared source snapshots matched 51 file hashes. Twelve separately pinned build, archive, receipt and deployment files were unchanged.

The original hand anchor obscured the charge cue. The revised anchor offsets the palm toward the outside. The first paced test repeated a jump after crossing the sill. The driver now checks approach direction. Early radio cues predated the short clip and caused a negative audio timestamp. The exporter now skips events outside the clip and uses an independent mix file. Duplicate pointer ownership is rejected, and cancellation clears its guide and sustained action. The film captures 1,163 consecutive rendered frames at a scripted 24 Hz. Its 48.46 seconds of playback are independent of capture time. Staged tests and independent artwork reviews are identified separately from the full route.

## Remaining review

Check the prints on a physical landscape phone, including system gestures and safe areas. Test the blend between perspective poses, small-screen readability of the cell and the feel of the three difficulty settings. Final artistic judgment and any public release decision belong to the operator.
