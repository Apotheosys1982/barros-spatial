# Frontier Ground • Recreation & Imagination

Local inspection edition, FG-EXPANSION-RECREATION-001. Open **dist/index.html** in Chrome. No server or network is needed. The original game and its launcher remain separate. This build does not publish anything.

## First visit

Choose Silver or Orange and press **Play**. Click **Outings** at the upper right. If the game has captured the mouse, press Escape to free the pointer. The same activities are available by walking up to them. Use WASD and mouse look or drag the left side to walk and the right side to steer. Space or Jump adds lift. Use the displayed E or H action, or tap the corresponding label. Press M for the pause menu and change animals there. Tour the map retains the free camera and the original Creator tools.

* **Garden trampoline** brings you to the steps. Join, steer, hold Jump and watch the other animals. Hop off to land. During free play the companions visit on their own. Try changing tabbies during a shared bounce.
* **Kitten court** starts near midfield. Face an end to kick, turn across the pitch to pass. Walk to the other balls for baskets and the lit pin. The agility trail starts at the striped tunnel. The kittens keep playing without you.
* **Bluebird rooftop** changes to the bird in free play. Wait until perched. Start **Water Balloon Party**. Wait for the marker to cross mint and press F, Space or the splash button. Tab or Next cycles guests and the floating hoop. Leave to fly again. Bird Flight on the title screen is the separate survival game.
* **Visit treehouse** takes you to the selected entrance. Enter, explore and use nearby lamps or toys. Use Step outside to return. At the entrance **Decorate** opens the room designer. Each room remembers its own layout. The personal residence editor is also in Outings.
* **Decorate the villa** opens the ground floor plan. Pick a piece or use a thumbnail, move, rotate, select a finish and place. Use the editor's Export for a backup before moving the HTML file, changing browser profiles or clearing storage. See HABITAT.md for shortcuts, room limits and migration.

## Rebuild

Extract the source ZIP keeping the sibling directories together. From 04_Engines/Frontier-Recreation, use Node 22 and run

```sh
npm ci
npm run build
node tools/party-bounce-test.mjs
node src/sports-check.js
node tools/soak.mjs
node tools/portals.mjs
node tools/benchmark-rec.mjs phone
node tools/benchmark-rec.mjs
```

The install can use npm ci --offline with a populated local cache. Three 0.187.0, esbuild 0.28.2 and playwright-core 1.65.2 are pinned. The offline runtime has no dependency on Node. Browser checks require local Chrome. Benchmark process sampling uses macOS utilities. The capture tool additionally needs Playwright's compatible ffmpeg and system ffmpeg and ffprobe. In this run a local executable alias in .capture/ffmpeg-1013/ffmpeg-mac supplied ffmpeg via PLAYWRIGHT_BROWSERS_PATH. The walkthrough is included in the ZIP and also available separately. Reproduce review results in a scratch copy because capture tools write files to evidence.

## Architecture and handoff

The build uses WorldForge's scene loop, cabin registration, MotionForge and GameAudioForge. The original distribution remains in the sibling WorldForge folder for rollback. The assembly source, input policy and travel transitions are src/world.js, src/navigation.js, src/main.js and src/recreation.js. World updates continue outside the displayed room. Avatar switching in free play transfers ownership to the relevant existing rig or temporarily uses the companion pose on the deck or in a room. A title restart resets the selected avatar. Escape and Clash retain their own rules.

The baseline has two playable tabby coats, a human explorer, bluebird, rabbit and squirrel, 21 instanced wild animals, the resident queen and two kittens, a pair of demonstration cats and mode-specific hunters. RecreationForge adds one persistent companion for each coat and one for each discovered wild species. It borrows the three actual resident rigs for excursions. Wild individuals keep their original home ranges and escape AI and can join splash play. Companion decisions do not replace all wildlife behavior.

| Phase | Implementation | Evidence |
| --- | --- | --- |
| 00 | Original build, original outdoor tree sites in critters-habitat.js, cabin, creator and camera inventory | baseline.sha, base.json and base images |
| 01 | bounce.js applies a bounded substep spring model, separate rider slots, species responses and cloth deformation. bounce-art.js provides the deck | party-bounce-results.json and gameplay |
| 02 | title-cats.js alternates wet and dry routes. versus.js sends swimmers ashore after an extended swim and temporarily discounts water targets | title-actual.json, title.json, soak.json and rejected trace |
| 03 | party.js and party-art.js couple the perch check, camera, timed challenge, guest reactions and fixed-capacity splash visuals | touch-aim.jpg, browser logs and scoring trials |
| 04 | sports-motion.js computes ball paths, guarded restarts, rotating targets and kitten choices. sports.js transforms to house space. sports-art.js provides the court | kitten-tests.log, play captures |
| 05–06 | HabitatForge allocates one expanded scene at a time. The physical hut and ladder stay in place. A fade bridges to independent coordinates, with the exterior return point retained. Layouts and activity state outlive disposal of the room meshes | portals.json, habitat-qa.json, habitat-villa.json and HABITAT.md |
| 07 | recreation-forge.js scores opportunities using recent history, personal preferences, travel, nearby friends and availability. routes.js uses bounded transient grid searches. Interior paths use furniture clearance. Family play is delegated to sports-motion | soak.json and game-checks.json |
| 08 | GameAudioForge bank, category gains, distance and panning, material cues, randomized pitch, cooldowns and event feedback | sibling audio registries, sports logs and walkthrough |
| 09–11 | Separate scene rendering, shared materials and bounded visual systems. Instrumentation lives in tools and evidence | BLACKBOX.md, independent.md, scope.json |
| 12 | Standalone, portable sources, gallery and continuous capture | local deliverables |

## Reuse contracts

Pass the current scene, navigation, terrain, habitat and cabin assets to the director. Each companion owns one phase, one location, a path queue, visitation memory and cooldowns. The caller advances the deck before the director and the camera before the party. An actor is rendered in one coordinate space. Release actors before disposing room meshes. Render the active HabitatForge scene, retaining logical state elsewhere. Supply a per-frame position or null and view yaw to sports.context, then call use on an intentional action. Do not turn the gameplay check scripts into dependencies of the shipped application. The standalone art gate checks hashes through 5. Gate 6 remains open for the operator.
