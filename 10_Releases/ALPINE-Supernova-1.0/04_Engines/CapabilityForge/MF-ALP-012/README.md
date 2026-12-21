# ALPINE — Supernova Edition • 1.0

John accepted ALPINE as a reference milestone. Athlete refinement is deferred. The approved release scope adds a Desktop launcher, a moving menu, social metadata and a production deployment to Identity 11. No new poses, Tripo jobs, terrain, physics or trick changes.

[Play the game](https://alpine-supernova.netlify.app/) • [Release snapshot](https://6b281161aa169bc0906066a1--alpine-supernova.netlify.app/) • [Skills](SKILLS.md)

## Play

Double-click ALPINE.app on the Desktop for a local copy. It opens Chrome or the default browser and needs no network. Use A/D or arrows to steer, W to tuck, S to brake, Space to jump, G for Weddle, F for Indy and Q/E to spin. On mobile drag or use the buttons. Choose Watch the run for replay or Inspect 3D rider to orbit. Rider variants are under Ride settings. Browser records are per origin. Existing desktop and earlier browser saves were retained at their original locations and are not synchronized.

The 23.07 second video loops 692 gameplay frames at 30 fps. The MP4 is muted and pauses for gameplay. The poster remains available on autoplay refusal or reduced motion. Playback is controllable. This is directed replay, including slow motion. The public loader fetches approximately 82 MB of JavaScript before HTTP compression in addition to the approximately 7 MB movie. Only the contents of web are public. The exact alpine subdomain was unavailable. The dedicated project uses alpine-supernova. Netlify badge injection was disabled on this site after it intercepted the pause control.

## MotionForge handoff

State is authoritative at 120 Hz. flow.js maps edge, load, height, grab timing and recovery into convex weights for P01–P10, G01, G02 and I01. The Weddle P06 stays the artistic anchor. One dominant board-registered mesh is visible per rider. The ten upper control translations move its surface toward shared semantic handles. Twenty pair-specific correspondence fits use symmetric nearest-surface samples with graph diffusion. Corrections are relative signed millimetre deltas stored separately for each side. Cuff stabilization guards the right glove. Globals rotate the complete pose, independent of the course camera. A cut, morph fit and old rig are available for inspection. This system has no common UV layout across poses.

The earlier raw, aligned and transition results are in 010 and 011. Compare ../MF-ALP-011/proof/switches.json against switches-shielded.json. The final identity pass reduced the average adjacent-tick surface gap from 14.71 to 12.22 mm across 48 switches. Genuine motion and sampling affect that result. There are still differences in hem, jacket volume, hood, glove shape, panel boundaries, boots and graphics. P08 to P09 remains the largest measured switch. Preserve these limits. Sustained 60 fps and physical phone qualification remain open.

## Rehydrate

The private repository-relative snapshot is under 10_Releases/ALPINE-Supernova-1.0. Verify inventory.json before copying. Keep the path structure for cross-edition references. The held Weddle is traced to 008, the rejected experiment to 009, original artwork and Tripo settings to 010, editable identity corrections to 011, and the final static site to 012/web. Never rerun reconstruction queues to recover a game. The snapshot excludes machine-specific dependencies and transient caches. It is a local freeze, not an off-device backup.

Use a separate copy for experiments. The locked lab package requires Node 22 and its matching esbuild, Three and Playwright versions. Use the existing ALPINE tools with sharp, Chrome, FFmpeg, Python and macOS iconutil. Check source paths before operating. The production entrypoint is node src/build.mjs. Preserve the released video and card or rebuild the exact replay cuts with the original 011 standalone at local/frozen.html, node src/takes.mjs, node src/takes.mjs --film, bash src/encode.sh and node src/card.mjs. For a fresh launcher use osacompile on src/launch.applescript and install the generated Game.icns before src/app.sh. App installation opens the launcher. No Netlify operation is needed for offline play. The original site-specific command is preserved as evidence in src/publish.sh. A future publication needs an explicit operator instruction.

Run node src/check.mjs app and node src/extra.mjs for the installed app. Run node src/check.mjs live and python3 src/cards.py to test the live release. QA uses Chrome, including phone emulation. The social check requests public markup and JPEG with two crawler identifiers. Third-party cache refresh is outside the test.
