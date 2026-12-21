# PocketForge 1.0 • engineering handbook
PF-PIXELDIORAMA-001 · Local candidate · BARROS Spatial

## Resume entry points

Read the operator's Blueprint.txt, Recovery.md, art/decision.md, study/qa.md, BLACKBOX.md and status.json. Start from the editable source, never the minified distribution. Keep hashes intact by copying the package to a fresh revision before experimenting. The current module implements PixelDiorama. ArcadePlatformer and ClassicPixel remain proposals. Griffon Covenant, PURRBOY integration and PURRCORE Pocket require separate authorization. No network service, account, host game or publication is needed for play.

|Checkpoint|Recover from|Test|
|---|---|---|
|00|Recovery.md, inherited, evidence/preservation.sha|Verify sibling baselines in the original workspace|
|01|art, art.json and art.lock.json|python3 tools/art_gate.py art.json --through 2|
|02|src/art.js, sprites.js, scene.js, data/lab.json|node tools/build.mjs lab|
|03|study, evidence/cost.json, Laboratory and Gallery|verify art through 5, inspect the two corrected images beside the rejected images|
|04|tools/world.mjs, story.mjs and districts.mjs|npm run validate|
|05|checkpoints/CP05 and shared source|Open archived HTML. Its endurance record applies to that digest only|
|06|src/editor.js and editor.css|Open the editor and import data/agent.json|
|07|dist, src, data, tools, evidence, scope.json|npm test and the checks in README|

Each row names recoverable inputs. These are logical checkpoints. Only CP05 has a second executable snapshot. Changes to the delivered stage are tracked in the evidence and scope ledger. This is a local working copy, independent of the repository's other accepted games.

## Runtime boundaries

|Owner|Responsibility|
|---|---|
|src/app.js|Standalone entry. Imports authored JSON and title art, creates a single main element and activates the module.|
|src/game.js|State, input ownership, objective logic, menus, NPC clocks, transitions and save channel. Imports Activity from the inherited SimulationForge copy.|
|src/world.js|Pure data validation, canonical catalog and tile compiler, shared by game, lab, editor and CLI.|
|src/scene.js|Profile-specific projection, light selection and transitions, art activation, camera tracking, render targets, optical treatment and disposal.|
|src/sprites.js|Texture atlas compiler, contact shadow, directional proxy and visible pose.|
|src/art.js|Deterministic textures, terrain, architecture, foliage, water, moving machinery and luminous marks.|
|src/audio.js|Procedural score and environmental mixing owned by one module.|
|src/lab.js|Interactive matched camera and rendering controls.|
|src/editor.js|Document store, history, validation, thumbnails, selection, preview and ephemeral playtest.|
|tools|World generation, compilation, packaging, recording, qualification and reproduction. The inherited RenderForge file is used only for data and digest helpers.|

### Host interface

Import moduleFor from src/game.js in a bundler with CSS text and JSON loaders. Provide an empty, dedicated container, a version 1 world, and optional storage, cover and onExit fields. Supply a URL or data URL for cover to show a standalone menu. Omitting it starts play immediately. Use storage null to disable progress writes in a playtest. Settings use a separate preferences key. Standalone progression keys take the form pf:WORLD:1. Hosts using multiple user profiles should supply their own stable key.

~~~~js
const module = moduleFor(container, world, {storage: 'adventure-slot-2', onExit: leave})
module.Initialize()
module.Activate(savedSnapshot)
const snapshot = module.Serialize()
module.Suspend()
module.Resume()
module.Restore(snapshot)
module.Dispose()
~~~~

Initialize allocates the renderer and installs abortable listeners once. Activate can take a plain saved state. Restore consumes a copy, checks world and position, and respawns at a stable pose. Serialize returns plain data, including the map, flags, conversation ledger, partial melody, resident positions, activities and player pose. Transient input, remaining route, jumping and open dialogue are discarded on restore. Suspend cancels the next frame, clears input, saves and silences. Resume restarts the loop and audio. Hosts must give one module exclusive keyboard and audio focus. Dispose is terminal and safe to repeat. Drop references to the returned module and remove its container afterwards. Only one running instance per page is supported by the current CSS and keyboard bindings.

PURRBOY is an adapter contract. A future Frontier Ground host should snapshot the cat and camera, animate its console presentation, relinquish input, pause expensive host work, and mount the module on a user gesture. The exit callback should serialize, suspend, dispose and unmount before restoring the camera, audio, input and character. The editor exercises standalone mounting and exit in isolation. It does not test a handheld or modify Frontier Ground. File URL storage can differ by browser and path. A copied HTML file may start a fresh slot. Keep the original path for Continue.

### Frame and art contract

Three r187 owns WebGL2. Distances are metres. Positive Y is up and positive Z is south toward the default camera. One logical tile spans a metre. The vertical lens defaults to 28 degrees at 32 degrees elevation. A finite focus rectangle keeps the camera near each map. The lens follows at an exponential rate, with a portrait framing adjustment. The narrow lens keeps the doors readable and gives a slight size change as Pip crosses the footbridge. See the matched twelve projection views before adopting a different camera. No camera orbit. Use orthographic by passing fov 0 to stage.load.

Call stage(canvas), then load(compiledMap, options), draw(dtSeconds, states, flags, optionalFocusXYZ) and dispose(). A state contains id, x, z, optional y, dir, pose, jump and clock. Keep the player first. Camera focus override is useful for art comparisons. Light, dof, bloom, zoom, contact and shadow can change on the fly. Reload the map when changing atlas resolution n, bearing count dirs, texture density, light slots, shadow quality or filtering. Lab WASD moves, H hides controls. Use tools/refresh-studies.mjs for a separate image set. Never overwrite the signed reference views to make a changed revision appear unchanged.

Instance groups share one geometry per primitive and material family. Ground, brick and timber use deliberately coarse marks. The density control is defined per metre tile. Large architectural elements have UVs fitted to the piece and foliage keeps a dedicated cutout grid. Sky fill, warm key light, the shadow pass, baked palette variation and four nearest local emitters give the standard appearance. The visible sprite stays upright around the Y axis. Scale compensates for the pitch. Decorative terrain extends beyond navigation limits so the portrait view has a foreground. Independent actor cutouts face the light, write shadows without visible color and track the same atlas. The soft ellipse stays at ground height when Pip jumps. Wind is a vertex offset. A single point buffer handles pollen and wet-weather particles. The margin blur is a screen-height approximation to tilt shift. It shares a reduced target with bloom. There is no physical depth-of-field model. Switching both off bypasses the small pass. Water motion is a texture offset. No reflections are claimed. Frustum culling is per render object or batch. Maps are small and only the active map is resident. Shared maps and geometries are disposed on transition. Shader programs may warm again. No free-roaming world streaming.

### Sprite production

1. Lock references with independent critique under art. Compare generated silhouette, controlled views of existing geometry and reconstruction. The generated painting gives fur, scarf, palette and proportions. Full-colour concept pixels do not go into the movement sheet. The original tabby, otter and rabbit are reconstructed by the dedicated pixel authoring functions in src/sprites.js using the common manifest data/characters.json. No third-party sprites.
2. Make changes in the manifest and the corresponding silhouette, ear, tail, costume and face layers together. Do not rotate a render of a baked character. Frame time in the JSON file is milliseconds. The generated atlas uses columns of sequential clips and compass rows beginning south, then southeast. Coordinates have a top-left image origin. Ground contact is at the center bottom of the quad. UVs invert the row at runtime. A 48-pixel cell is the standard. The width of each square is n. To crop frame f of a named clip use x = n × (start + f), y = n × direction. The vertical offset of a jump is external to its cell.
3. Atlas canvas and runtime sheet metadata are created from the same function. study/*.png and data/{tabby,hare,otter}.json are inspection derivatives. The 32 px version reduces face and bag detail. At ordinary distance the 64 px version scales the same authored patterns up without adding a second set of details. We kept 48 and eight bearings. Diagonals partly reuse the side and rear drawings and animated poses share a skeleton. Nearest sampling preserves outlines. No generated normal or emissive maps are implied.
4. Review a complete movement cycle in Gallery, step single frames and check the first and last column of each action. Inspect the actual bridge seam frames as well as the close-ups. In the original workspace tools/geometry-control.mjs optionally renders eight angles of the earlier approved Frontier classic rig at three resolutions. This diagnostic requires the prior sibling sources. The delivered game and its rebuild are independent of them.

### Canonical data contract

Use data/world.schema.json for structural assistance, data/manifest.json for the asset catalog, data/world.json for production and data/agent.json for a small example. The compiler adds cross-field, runtime and navigation checks. The source constructor is tools/story.mjs. Running it intentionally replaces data/world.json. To ship editor-authored content, replace data/world.json with the exported JSON and run npm run build without regenerating the story.

A world has version 1, id, maps, optional name, profile, assets, start and goals. IDs use ASCII letters, digits, hyphen or underscore. Map IDs are distinct. Object IDs are unique within each map. Use unique IDs across maps for collectible and grant flags. The player ID is reserved. Map dimensions are odd integers between 3 and 81 inclusive. Index a tile with (round(z) + floor(h/2)) × w + round(x) + floor(w/2). The tile count is w × h. Tile fields are kind, y in metres and optional walk. Water is blocked. Set bridge for a crossing. Four-neighbour navigation rejects steep edges above 0.36 m and checks circular footprints between tile centres. The controller has radius 0.2 m. Footprints correspond to gameplay needs rather than complete decorative outlines.

Objects have id, asset, x, z, scale, rotation in degrees and collision radius before scale. Use the exported object() factory to supply defaults. A lamp or point may supply light power. A character can hold a schedule of [x,z] waypoints and an optional parallel agenda list. Residents think less often at distance. Their logical state is preserved on area exit. They do not run in unloaded interiors. Their preferences are authored routes and different dwell times. Home and workshop visits are represented at waypoints within a map.

Set label for a selectable action. Dialogue uses text and optional again. A need flag gates interaction and lock gives the refusal line. grant writes a persistent flag. to changes maps. arrive is an optional legal [x,z] destination, defaulting to spawn. Star objects remember collection by object ID. The named sit, wheel and bell actions are sample adventure rules. A bell needs note 0, 1 or 2. A goal row holds [completionFlag, objectiveText, ...candidateObjectIds]. Journal travel resolves a legal route, then calls the same interaction as manual approach. Additional puzzle verbs need matching code and validator changes. Goals, custom art and new logic are authored in JSON or source. Generic placement uses the editor.

~~~~js
import fs from 'node:fs'
import {compile, object} from './src/world.js'
const w = JSON.parse(fs.readFileSync('data/agent.json','utf8'))
w.maps[0].objects.push(object('lamp',-3,4,'landing-flame',{light:1.2}))
compile(w)
fs.writeFileSync('data/variation.json',JSON.stringify(w))
~~~~

Run node tools/world.mjs data/variation.json to validate. A second path argument writes the compact round trip. The validator reports the affected map and object or tile. It cannot infer quest solvability in an arbitrary new story. For each branch, test reachability and required flags after the schema check.

### Authoring and sound

New begins a fresh document. Plus adds a map. Select a terrain brush and drag. Set Height stamps the chosen elevation. Walkability toggles individual tiles. The right pane controls names, spawn, active opening map and object properties. Choose an asset, then place one per click. Switch to Select to move an existing object. Turn off Snap for free placement. The 3D view follows the selection. Select open ground to return to map settings. Save and Load share the local editor slot. Export is the portable copy. Test builds launch on the current map. Escape and Exit playtest return without replacing the document. Desktop is recommended for authoring.

The working title of the score is Nine Sparks. src/audio.js contains the sequencer, interval melody and envelopes. Web Audio creates all sounds locally. Harmonic spacing, register, waveform and tempo vary with interior, night and rain. The bounded rain and stream noise beds change gain. Timber and land steps select distinct pitches, and the wheel pans and attenuates by distance. These are original synthetic cues. The audio context starts from user interaction. No downloaded music or sound effects.

## Local review tools

Use node tools/portal.mjs to check editing an interior connection, node tools/verify-app.mjs for diagnostic area views and the out-of-order melody, and python3 tools/audit-run.py for cross-checking the saved receipts. Run these in an independent checkout after archiving the accepted evidence. The full project may be packaged with python3 tools/handoff.py. It excludes build caches, hidden files, logs and installed dependencies. Recheck the resulting ZIP by extracting into a new directory and running shasum -a 256 -c SHA256SUMS. The phase evidence assignments live in tools/status.py and are a human review responsibility. Inventory generation and digest checks only report the assigned status.
