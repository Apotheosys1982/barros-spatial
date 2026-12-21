# WorldShell · Frontier Ground

WorldForge is the configuration-driven Three.js/WebGL2 runtime in BARROS Spatial. Frontier Ground is its first environment, with provisional procedural content and a replaceable survey specimen. The [original WorldShell SITREP](../../12_BlackBox/TS-WF-001-SITREP.md) records the v0.1.0 baseline. The current v0.2.0 artifact includes [MotionForge](../MotionForge/README.md).

## Open the artifact

Open [dist/index.html](dist/index.html) in Google Chrome. The live title screen appears on launch and refresh. It loops through an orbit of the house, a tracking shot of the running cats, and a pool flyover. Birds, rabbits and squirrels react to the preview cats. The player begins at the regular spawn when Play is selected. Pick a cat and select **Play** or start with **Explore in Director mode**. Use **Menu** or **M** in the game. **Game** switches cats or jumps to Cat Park, **Camera** changes the view, and **Settings** holds graphics, motion and audio. **Resume** returns to your session. Add `?tools=1` to the address for the asset inspector and diagnostics. The HTML includes the script, styling, scene configuration and both GLB fixtures. It uses no server, CDN, external assets or inference service. The verified reference is Chrome on ComputeNode-001 with hardware WebGL2. Director supports drag orbit, wheel zoom, right-drag pan and OrbitControls touch gestures. Use First Person, Third Person or Flight for MotionForge controls. Reset returns to the configured spawn and current view defaults. Import, placement, removal and fixture restoration are under **Manage asset**. The position inputs use meters relative to terrain for the default slot. **Stats** shows RAF-derived frame rates, framebuffer size and Three.js counters.

## Frontier House

The new two-story Frontier House follows the supplied reference with white cantilevers, black-framed glazing, timber fins, slate facing and a glass balcony. The stairs are on the right as you enter. Both avatars can walk up and use the glass door onto the upstairs deck. Choose **First person** or **Third person**, click the scene to capture the mouse, and walk up to the entrance. Press **E** when the nearby prompt appears. With the pointer released, the prompt is also a button. The door swings away from you on either side, and its collision volume follows it. Walk up to the windows for the same controls. Both avatars can use the doorway and windows.

The cabin is a procedural asset registered through the same placement and inspection path as the GLB fixtures. **Manage asset** can import another local GLB, remove the current asset, or restore the cabin. In Director, click a part to select it and use the inspector’s **Open** or **Close** control when close enough. The standalone build continues to run offline.

Run `npm run test:cabin -- OUTPUT_DIRECTORY` from this directory to verify physical entry, wall collision, exit, window movement and GLB replacement in installed Chrome. The existing motion test suites use the preserved survey fixture scene.

Run `npm run test:cabin-access -- OUTPUT_DIRECTORY` to verify entry and exit from both sides with both avatars and both ground cameras.

## Backyard pool

Select **Backyard pool** in Director for an overview of the 8.8 by 8.3 metre basin, tiled entry stairs, shallow sun shelf and diving platforms. The stone path and back door lead to the patio. Cats, rabbits and squirrels paddle across the basin and can use the steps to get out. A bluebird can land on the water, paddle and take off with **Space**. Wildlife and hunter cats can swim too.

The local water renderer blends surface highlights, tile visibility and wave fronts. Entering the water throws up droplets. Swimming makes a wake, with several swimmers able to create ripples at once. **Blue hour** adds underwater lighting and path lanterns.

### Boards and slide

- **Springboard** is the low flexible board at the far-left end.
- **Club Board** rises 1.08 metres above the deck on the side opposite the underwater stairs.
- **High Platform** rises 2.72 metres above the far terrace and has its own stairway.
- For the **terrace slide**, take the villa stairs and open the glass door to the deck.

Walk a cat to the tip of a board to start the dive. For a cat, rabbit, squirrel or bluebird, **E** at a board prompt also starts the dive. The terrace slide starts the cat's ride automatically at the chute. **Esc** skips ahead to the water, and reduced motion uses a stationary stunt camera.

Run `node tools/pool-upgrade-qa.mjs` to exercise the pool in offline Chrome. Run `npm run test:house` for the villa and original stunt physics.

## The house and rooftop garden

Use **E** at doors and fixtures. The entry opens to the kitchen, living area, powder room, and an indoor play nook where Juniper and her two kittens stay. The oak staircase leads to the bedroom, full bath, and pool terrace. Follow the terrace to its west end and take the outdoor stairs to the roof. Cats can also climb up from outside. Birds and squirrels can use the roof feeder and water dish. The garden valve starts and stops the sprinkler.

**Menu → Settings → Dynamic sky** runs a six-minute day-night cycle and changes between clear skies, overcast, and passing showers. Pick a fixed light preset to pause the cycle and clear the rain.

## Play as Frontier Cat

Choose **Silver tabby 3.0** or **Orange tabby** in the avatar menu. The title screen accepts the `?avatar=cat` and `?avatar=classic` links as avatar presets. Switching between cats preserves the player's position. Switching from Human to a cat resets to the front lawn and enters Third person from Director. Both first-person and third-person use the same feline controller and the usual mouse lock, WASD, Shift, Space, Ctrl and E mappings.

- Face a climbable surface and press **E** when the climb prompt appears. The cat approaches, grips and climbs in one action. Tap **Space** near a climbable surface to latch on, or hold **Space** while moving into it. The house's exterior walls lead to its flat roof. Tree trunks, rocks, solid furnishings and pool walls also accept climbing input.
- Enter the pool to swim. Cats paddle at the surface. **Ctrl** slows the stroke and **Shift** toggles a faster swim. Walk back up the steps or hold **Space** and move toward a pool wall to climb out.
- **V** cycles camera modes and **F** still toggles the independent Flight camera.

Silver tabby 3.0 has independent shoulder blades, wrist motion, toes, neck, jaw, eyelids, ears and whiskers. After 8 seconds without player input while grounded, it begins its idle sequence. It washes a paw and wipes its face, investigates its surroundings, bats a ball of yarn and curls up to sleep. Movement interrupts the sequence and restarts the idle timer. Third person shows the animations. Use **Close-up** to move the camera nearer. Release the mouse and drag to view from the side.

The original orange tabby's [reference image and animated GLB](../../07_AssetLibrary/FrontierCat/) are stored alongside their provenance. The active controller uses a capsule sized for the cat. The player uses a foot capsule and additional head and rump probes for upright props. Registered boxes, cylinders, and angled slide strips supply collision geometry. Flight, third person and Director protect the camera from intersecting the animated cat.

Run `npm run test:cat -- OUTPUT_DIRECTORY` from this directory to exercise both cameras, the cabin door, the flat roof, tree climbing, swimming and the return to the human profile in offline Chrome.

## Cat park and wildlife

Click **Cat park** to arrive in Third person at the paw-print steps west of the house. Hold **W** to reach the top, stop, then cross the bridge to the left. Walk under the bridge into the striped ball to set it swinging. **R** returns to the front lawn. Director offers **Glass corner** for the house and **Cat playground** for the course.

### Tower course and sandbox

Head west of the rope bridge to find the 3.85-meter summit tower. Face its climbing wall and press **E**. The staggered stepping pillars provide a jumping route. The nearby prompts identify the pinwheel, bounce mushroom, summit bell and slide. Use **E** to interact. The Tower Course card tracks all five activities, including reaching the summit.

Ride the slide into the sandbox. The chute supports the cat underfoot when it goes back up, and keeps the space below clear wherever the slope is higher than the cat. Walk across the sand to leave paw prints, then press **E** at a **Dig in sand** prompt to scratch. Aim before digging to choose where the hollow and displaced pile form. Near the purple castle flag, **E** packs sand from the surrounding area into a raised base, keep and turrets. The sandbox moves height between neighboring points and samples the changed surface for grounded movement. Edits last for the loaded scene.

### Wildlife tag

**Critter Clash** on the title screen starts a 60-second contest against a second cat. Both compete for the same animals. Rabbits are worth 100, squirrels 150 and birds 250. The pause menu freezes the match. The results show both scores, tag counts and Rematch.

**Wildwood Escape** offers a rabbit, squirrel or bluebird from the title screen. Ash and Rusty stalk the same 21 wildlife NPCs that are present in regular play. They search for available prey independently. The cats crouch, lunge and swipe in reach. Only a swipe that reaches the target can register the catch. It bursts the player into confetti and respawns them away from the cats. The HUD tracks how often the player has been caught, wildlife tags and the range and compass direction of the nearest refuge. Ash and Rusty have persistent named triangles and distance readouts, visible through cover. Edge arrows keep pointing toward either hunter when they leave the camera view.

- **Rabbit** uses **Space** to hop. Press **E** at a rabbit burrow to disappear and come out of its linked exit. The tunnels connect the meadow and the perimeter. Brambles and low stone dens provide cover when you stand inside them.
- **Squirrel** hops on **Space** and climbs when you hold **Space** near a tree trunk. At a perimeter climbing tree, **E** follows the trunk and branch to a nest. Press **E** in the nest to descend. Squirrels can also hide in the brush and dens.
- **Bluebird** flies in third person. Use **WASD** and mouse look, hold **Space** to flap, release it to glide, and use **Ctrl** to dive or land. **E** pecks when perched or lands the bird in a nearby nest when the HUD displays the landing prompt. Tap **Shift** to toggle boost. **Bird Flight** on the title screen jumps directly to the bluebird version of Wildwood Escape.

The refuge geometry is shared across all modes. In Wildwood Escape, fleeing wildlife may use burrows or climb into the canopy too. Burrows simulate entry and an exit with a short travel delay. The rock dens are walk-in shelters. Choose another mode from the main menu to return to cat play.

Tap **X** as a cat for a short-range paw swipe. Face a villa door or window at paw range to operate it, or swat the playground ball. Tap **Shift** once to sprint and again to return to a walk. Pause, focus loss and resetting clear the toggle.

Both cats play the same round. In Third person the camera starts behind the cat. Click the scene once for mouse steering. **W/S** move forward or back, **A/D** steer with movement, and a tap of **A/D** alone sidesteps for precision. **Shift** toggles sprint. Click again or press **Esc** to release, drag for free orbit, then click to realign the view behind the cat. The camera retracts at obstructions. The pool rides keep their own camera control.

When an animal is within 4.15 metres and in front of the grounded cat, a **Space · Pounce** prompt identifies the best unobstructed target. Tap **Space** to crouch and spring into a short guided leap. Silver tabby 3.0 reaches with its forepaws, tucks into a tackle on contact and bends into the landing. A catch still requires physical proximity. Without a target, Space keeps jump, climb and swim behavior. A running catch works too. Each catch removes the animal and its shadow and bursts 112 pieces of colored paper at the contact. The same animal returns after 2.4 simulation seconds, at least 10 metres from the catch and 8 metres from the player. It retries if no clear position is available.

Rabbit, squirrel and bird tags earn 100, 150 and 200 points respectively. A pounce adds 50 before the multiplier. Chain tags within 10 seconds to increase the multiplier up to ×5. The colored species indicators track the set. Each full set adds another 500 points and clears those indicators. The round continues across avatar changes and position resets. Reload for a new round. The best score uses browser storage when permitted.

The 21 NPCs use home areas and local steering around the procedural tree trunks and rocks. Repositioned imports do not update the home areas. The original scene and its safe spawn areas are the supported layout.

Run `node tools/tag-score-checks.mjs` for score arithmetic and storage, `node tools/chase-camera-qa.mjs OUTPUT_DIRECTORY` for Chrome steering, and `node tools/pounce-qa.mjs OUTPUT_DIRECTORY` for a live targeted catch, respawn, ordinary jump, both coats, screenshots and a canvas recording. The [hunt verification folder](../../09_Verification/worldforge/hunt/) contains the tested build receipts.

The park uses one merged static mesh, registered support and walking volumes, and a pendulum. Wildlife uses shared instanced geometry. The two scene flags are `environment.catPark` and `environment.wildlife`. Inspect the live animal states, tag count and toy contacts with `worldShell.activity()`. Run `node tools/park-checks.mjs` for physical traversal and `node tools/yard-qa.mjs OUTPUT_DIRECTORY` for offline Chrome checks.

## Editable source and reproducibility

From this directory, use the existing Node/npm toolchain for development.

```sh
npm ci --no-audit --no-fund
node tools/make-fixtures.mjs
npm run build
node tools/spatial-checks.mjs
node ../MotionForge/verify-physics.mjs
node tools/motion-qa.mjs /tmp/worldshell-motion-qa
```

The toolchain uses Node 22.22.3, npm 10.9.8, Three.js 0.187.0 (MIT), esbuild 0.28.2 (MIT), and playwright-core 1.65.2 (Apache-2.0). Three.js includes GLTFLoader, GLTFExporter, OrbitControls and geometry utilities. The generated HTML carries the Three.js license. The lockfile preserves npm registry URLs and integrity values. Playwright uses the installed Google Chrome binary. The historic WorldShell-only qualification harness belongs to the original tagged executable. Set `WORLDSHELL_CHROME` to select a different local Chrome path or `WORLDSHELL_HTML` to qualify an extracted artifact.

## Coordinate and placement contract

- World coordinates are right-handed and Y-up. Units are meters. Local glTF/GLB uses its original transforms and hierarchy, with an explicit placement wrapper at its origin. No recentering or fit-to-view scale is applied.
- Terrain is centered at X=0 and Z=0, with 100×100 m default dimensions. Height queries interpolate the generated triangle surface. The integration position defines the trail/station region and terrain's reference elevation.
- Survey Station is at X=0, Z=0, terrain Y=0, with a 3.05 m radius and a 0.27 m deck. The initial asset origin is X=0, Y=0.27, Z=0. A positive Y placement value is an offset above ground when `groundRelative` is true.
- The placement interface accepts XYZ positions, XYZ Euler degrees in `XYZ` order, independent positive XYZ scales, and a ground-relative flag. The station preset looks from `[6.2, 3.6, 8.6]` toward `[0, 1.25, 0]`. Overview and ridge presets are also in the scene manifest.
- Registered GLB entities expose asset and mesh IDs, local and world matrices, material names, bounds and world positions. Environmental instances expose each seeded local position, yaw in radians and scalar scale. The identity parent transforms make their local and world values equal in Frontier Ground. Station metadata has its own matrices.
- Import accepts self-contained GLB and glTF with embedded resources. Local UI import has a 32 MiB engineering limit. Geometry backed by external relative files, Draco/KTX2/Meshopt decoder-dependent payloads, and animation playback are outside this qualification. Use embedded standard glTF materials and preserve semantic node names.

## Reusable architecture

| Module | Contract |
| --- | --- |
| `src/world.js` | Scene configuration lifecycle; exposes camera and asset subsystems for integration. Reconfiguration retains the WebGL renderer and replaces scene resources. |
| `src/renderer.js` | Hardware WebGL2, DPR/resize, tone/color management, resolution/pixel inspection and context loss/disposal. |
| `src/terrain.js` | Configurable indexed topology, deterministic elevations and exact triangle-based height lookup. |
| `src/atmosphere.js` and `src/lighting.js` | Procedural sky/cloud shader, distant silhouettes, fog, illumination, shadow map setup, preset switching. |
| `src/vegetation.js` | Replaceable environment definitions. Instanced fir, aspen, slate, granite, grass and wildflowers, seeded to terrain. |
| `src/assets.js` and `src/station.js` | Pinned GLTFLoader, ground offsets, transform metadata, replacement and GPU resource disposal. |
| `src/navigation.js` | Four camera modes, MotionForge keyboard and mouse input, terrain and solid collisions, saved Director viewpoints and opt-in audio. |
| `src/interaction.js` | Pointer raycasts, physical selection, highlight, world metadata, mesh isolation/restoration, camera focus. Emits `worldshell:selectionchange` from the canvas. |
| `src/config.js`, `src/main.js` | Validated scene ingestion and seed, quality profiles, user controls, diagnostic readout and integration-facing browser API. |
| `tools/spatial-checks.mjs` and `tools/qualify.mjs` | Numeric geometry review and isolated offline Chrome integration, measurements and screenshots. |

The [scene manifest](scenes/frontier-ground.json) owns the seed, dimensions, densities, camera positions, profile limits, light presets, palette, public placement contract and runtime dependency. The original WorldShell qualification harness changed the seed, dimensions, density, light and asset transforms using only configuration and asset interfaces, then restored the canonical state. It also configured a flat staging environment with no procedural vegetation or atmospheric objects, and retained the GLB path and navigation. Renderer, import and interaction do not depend on outdoor objects.

## Integration API

The offline build exposes `window.worldShell` for inspection and controlled integration. The editable modules can also be imported directly into a Three.js integration project using the same dependency pin.

```js
const spec = worldShell.config()
const id = spec.integration.asset.id
await worldShell.load(id, await file.arrayBuffer(), spec.integration.asset, file.name)
worldShell.place({ position: [1, 0.27, 0], rotationDegrees: [0, 35, 0], scale: [1, 1, 1] }, id)
const view = worldShell.asset(id)
const metrics = worldShell.stats()
```

Additional APIs include `configure(scene)`, `restore()`, `heightAt(x,z)`, `environmentalEntities(id)`, `station()`, `selection()`, and `remove(id)`. GLB replacement keeps the previous model mounted until parsing and initial transform validation succeed. The browser artifact can be rebuilt from the tagged source with the versioned dependencies, and earlier private candidates can be restored by opening their bundled HTML.

For TS-AF-001, follow the [AssetForge handoff](../../08_EngineeringKnowledge/worldshell-assetforge-handoff.md). This WorldShell work uses the controlled survey specimens only.
