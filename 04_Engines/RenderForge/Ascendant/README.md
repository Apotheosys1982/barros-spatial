# Aether Observatory • Ascendant 08

Open Aether.html directly in Google Chrome. It contains the playable scene, native terrain module, textures and lighting. Select Explore, then use the mouse and WASD. Shift runs. E operates the glazed terrace doors behind the spawn point. C opens the studio controls for the telescope and dome. V plays the in-engine camera sequence. M mutes. Escape releases the pointer.

Q steps through 13 inspection positions. The digits 1 through 0 frame the ten retained hero classes. Click the scene to resume walking. H and J frame the lounge and sofa. G changes diffuse bounce, B direct light, O visibility and I the lighting diagnostic. These switches principally evaluate west-room lighting. The hour and exposure stay locked for comparisons.

Review.html in the extracted Review package provides matched pairs, rendered materials, 4K frames, concept sheets and Walk.mp4. The source edition includes the development inputs. Review and source are separate archives. Read REPORT.md and METRICS.md for scope and limitations.

## Editing and rebuilding

Use Node 22, npm and Python 3. Install pinned dependencies with `npm ci --ignore-scripts --no-audit --no-fund` in the extracted source folder. The development install needs the npm registry or a warm local cache. Run `node compile.js` to build the single HTML using the included transport data. Use `node export.js` with desktop Chrome installed to export the geometry again. Run `sh rebake.sh` on macOS with clang++ to regenerate all three lighting profiles. Recompilation requires no external asset services. Only use npm ci in an isolated extraction, as the development workspace may share its dependency directory.

The top-level production modules are selected by world.json and capabilities.json. The preserved Zenith dome.js and retreat.js are references. The active assembly uses gallery8.js, crown.js, pavilion.js, summit.js, sockets.js, interior.js and alpine.js. For new artistic revisions preserve the locked edition, create fresh reference manifests and repeat studio acceptance before baking. See surface/SKILL.md. Render generated material inspection sheets with `node gallery.js`. Use `./surfaceink '@@SurfaceInk;Activate'` to print the local production spec. Never run a legacy revision's packaging scripts against this edition.

Technical verification uses verify.sh, station-test.js, route1080.js, blackbox8.js, meter.js, audit.js and film.js --walk. FFmpeg and FFprobe are needed for film work. inspect.js before expects a neighboring verified Zenith folder. Run the repository's ./scope for live status or python3 scope.py scope.json in the full workspace. Archived evidence is a snapshot. The .lock.json files through stage five do not confer operator approval.
