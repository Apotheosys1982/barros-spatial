# TERMINUS Spatial · WorldForge commissioning SITREP

Instrument TS-WF-001 · WorldShell v0.1.0 · Frontier Ground · ComputeNode-001

**Engineering disposition** — Private local release candidate. Work order passage and the annotated tag `worldshell-v0.1.0-rc.1` identify the qualified snapshot. Mission Control visual acceptance remains pending. The accompanying source package identifies the exact Git commit in SOURCE.json and in its post-package verification record. The initialization release remains at `v1.0.0`, commit `49edbc27407f377b0578a48cdae502a17bedddb0`. TS-AF-001 remains draft and its work-order file was preserved byte-for-byte.

## Executable environment and receipts

| Artifact | Repository location |
| --- | --- |
| Offline Chrome application | [04_Engines/WorldForge/dist/index.html](../04_Engines/WorldForge/dist/index.html) |
| Editable engine, scene, fixture generation and dependency lock | [04_Engines/WorldForge](../04_Engines/WorldForge/) |
| Scene configuration | [scenes/frontier-ground.json](../04_Engines/WorldForge/scenes/frontier-ground.json) |
| Reproducible local GLBs | [survey-a.glb](../04_Engines/WorldForge/fixtures/survey-a.glb) · [survey-b.glb](../04_Engines/WorldForge/fixtures/survey-b.glb) |
| Dependency and renderer receipts | [Pinned acquisition](../09_Verification/worldforge/WF-01-dependencies.json) · [Renderer probe](../09_Verification/worldforge/WF-01-renderer.json) |
| Geometry and browser results | [Terrain and population](../09_Verification/worldforge/WF-02-04-spatial.json) · [Final browser and performance receipt](../09_Verification/worldforge/final/execution.json) · [Qualification summary](../09_Verification/receipts/worldshell-qualification.json) |
| Actual rendered previews | [Overview](../09_Verification/worldforge/final/frontier-ground-overview.png) · [Ridge](../09_Verification/worldforge/final/frontier-ground-afternoon.png) · [Component inspection](../09_Verification/worldforge/final/survey-component-inspection.png) · [Portrait viewport](../09_Verification/worldforge/final/frontier-ground-portrait.png) |
| Corrections and repeat testing | [Review record](../09_Verification/worldforge/review-notes.md) · [QA artifacts](../09_Verification/worldforge/) |
| Internal reproducible release ZIP and SHA-256 | [10_Releases](../10_Releases/). The ZIP includes SHA256SUMS and SOURCE.json. |
| Operational continuity | [Engine registry](../03_Registries/engines.json) · [Capability registry](../03_Registries/capabilities.json) · [State](state.json) · [BlackBox](events.jsonl) |
| Downstream integration | [WorldForge contract](../08_EngineeringKnowledge/worldforge-capability.md) · [AssetForge handoff](../08_EngineeringKnowledge/worldshell-assetforge-handoff.md) |

## Implemented and verified

- Three.js r187 initial and final independent execution checks exercised a hardware WebGL2 context on the A18 Pro. Color and depth rendering are live. The standalone HTML embeds dependencies, scene data and both controlled GLBs. Chrome opened it over file:// with the context offline and zero attempted HTTP(S) requests. The test deliberately invoked WebGL context loss and observed the visible fallback and disposal path.
- Frontier Ground uses seed 417229 on a 100×100 m domain with 104 terrain subdivisions per side, two tree and two rock variants, seeded grass and wildflowers, directional and hemisphere lighting, fog, sky, procedural clouds and distant ridges. The ground sampler matched 128 independent triangle ray intersections. Instance positions followed terrain height. Daylight and late-afternoon renders were visually reviewed by the implementing agent.
- Inspection tests exercised primary drag orbit, wheel zoom, right-drag pan and reset. Exploration tests exercised keyboard movement, drag orientation, 1.7 m terrain clearance and clamping at the configured boundary. Portrait sizing was checked in a resized desktop Chrome viewport.
- The default GLB has eight named mesh components, four distinct materials and bounds of 2.0 × 2.6 × 2.4 m. Its orientation witness points along positive Z. The slot placed the base 0.27 m above zero terrain elevation. A physical click hit SurveyCore through the actual raycaster and raised a semantic event. Highlight, material/dimension inspection, focus, isolate and restore responded to the selected mesh.
- A second GLB replaced the first, survived independent yaw and scale changes, and was later removed and restored. Disposal reported tracked geometries and materials, and an invalid replacement left the previously loaded asset mounted. A second file was imported through the user file picker. Runtime-only changes to seed, world size, vegetation density, sunlight and asset placement produced different measurable scene state. Restoring canonical configuration reproduced the sampled instance transforms and terrain. A flat staging configuration reused the same engine and fixture path with outdoor population and atmosphere disabled.

## Sustained profile measurements

| Profile | Buffer | Density | Shadow map | Duration | Mean FPS | p95 frame | Calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Performance | 1080 × 675 | 0.45× | 768² | 60.01 s | 60.00 | 16.70 ms | 24 | 64,327 |
| Balanced | 1440 × 900 | 1.00× | 1536² | 60.00 s | 60.00 | 16.80 ms | 24 | 110,212 |
| Fidelity | 1655 × 1035 | 1.37× | 2048² | 60.01 s | 60.00 | 16.70 ms | 24 | 141,085 |

Frame timings are browser requestAnimationFrame intervals from the static canonical camera with live clouds. The three profiles were measured in sequence with warm-up and timed over 60 seconds each. Geometry counts and draw calls are Three.js main-pass statistics. All measurements are device-, viewport- and workload-specific. RAF cadence reflects browser scheduling. Neither RAF cadence nor Three.js resource counts measure GPU utilization or GPU memory. The QA harness also ran navigation and interaction outside the steady-view samples.

The resource receipt includes 26 system samples. Swap used ranged from 1,097.62 to 1,097.62 MiB, with 1,097.62 MiB at the start and 1,097.62 MiB after closing Chrome. macOS reported system-wide memory free percentage from 57% to 61%. The kernel pressure level samples were 1. These system observations do not isolate Chrome memory.

## Decisions, corrections and limits

Procedural placeholders are independently replaceable; the survey instrument is a transport, materials and interaction specimen. The first composition gave too much vertical space to distant ridges. The corrected silhouette leaves more visible sky, and the revised screenshots were inspected. A shadow-cache invalidation was added for selection and isolation changes. The final browser qualification was rerun on the updated bundle. The executable is qualified on installed desktop Chrome through Playwright Core. No additional browser was downloaded, and the mock portrait viewport establishes responsive layout only. No third-party visual reviewer or Mission Control acceptance is claimed.

WorldShell has only experienced the controlled assets and their measured workload. Animated glTF, compressed decoder-dependent assets, externally referenced resources, touch on physical mobile hardware, context restoration after force loss, other browsers, and full scientific/simulation environments remain unqualified. Touch inspection is wired through OrbitControls. Exploration movement uses a keyboard, with pointer drag for look control. The benchmark used the calibrated engineering fixtures, and no neural assets or training models were acquired.

## Next authorized action and resumption

Open a fresh Codex session at the lab root and use `@@Spatial;Activate`, `$barros-spatial`, or `python3 lab.py resume`. Open the final qualification receipt and candidate tag referenced by the completed work order. When Mission Control supplies the approved SpatialICS Visual Authority Package for TS-AF-001, validate it and record the separately authorized dependencies, checkpoint budget, inference and derivative scope. Use the named survey station, lighting profiles and view presets to compare the first production GLB. Seek Mission Control visual acceptance before treating the environment as production authority or distributing it.
