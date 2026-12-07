# WorldShell · Frontier Ground

WorldForge is the configuration-driven Three.js/WebGL2 runtime in BARROS Spatial. Frontier Ground is its first environment, with provisional procedural content and a replaceable survey specimen. The [original WorldShell SITREP](../../12_BlackBox/TS-WF-001-SITREP.md) records the v0.1.0 baseline. The current v0.2.0 artifact includes [MotionForge](../MotionForge/README.md).

## Open the artifact

Open [dist/index.html](dist/index.html) directly in Google Chrome. The HTML includes the script, styling, scene configuration and both GLB fixtures. It uses no server, CDN, external assets or inference service. The verified reference is Chrome on ComputeNode-001 with hardware WebGL2. Director supports drag orbit, wheel zoom, right-drag pan and OrbitControls touch gestures. Use First Person, Third Person or Flight for MotionForge controls. Reset returns to the configured spawn and current view defaults. Import, placement, removal and fixture restoration are under **Manage asset**. The position inputs use meters relative to terrain for the default slot. **Stats** shows RAF-derived frame rates, framebuffer size and Three.js counters.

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
