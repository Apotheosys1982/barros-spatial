# RenderForge V2 · Solace Garden Residence · Arroyo

RF-PHOTO-012, local architectural study. The building remains the single-storey 9 × 5.6 m Sun Reed design. The standalone editions open directly in Chrome offline. Choose Explore home and drag to look, use WASD or arrow keys to move, H to toggle controls and the floor plan to jump to rooms. The guided tour can be paused or scrubbed. Quality and canopy settings live in the plan.

## Build an isolated copy

Use an empty directory. Local test host was macOS arm64 with Apple A18 Pro and 8 GiB, Node 22, Chrome, a C++17 compiler and Python 3.12 for reference tests. Keep several GiB of free disk for transient builds, browser profiles, swap and reference snapshots. Run one heavy test at a time. Runtime needs Chrome WebGL2 with half-float color support and stream decoding. The npm lock includes authoring and verification tools. The offline command needs an existing npm cache.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node compile.js --preview
node tests/smoke.js Arroyo-preview.html
node compile.js --modular
node tests/smoke.js Arroyo.html
node compile.js --compact
node tests/smoke.js Arroyo-compact.html
```

The compiler writes the canonical products under generated and the build logs under proof. Full bakes use 128 and 48 samples for the two doorway states. The preview is diagnostic. Six pre-encoded WebP sources under .webp are digest checked against their corresponding masters. To rebuild the WebP files with the pinned Python packages, run `reference/.scratch/venv/bin/python materials/pack.py`. Image codec and native compiler changes can affect hashes. Dependencies, browser, compiler and Python environment are separate from this source archive. No installation is required for the finished HTML.

## Authoring and runtime

```text
locked art + scenes/arroyo.json -> core/ir.js -> scene parameters and semantic IDs
src/house, rooms, garden + context -> encode -> indexed meshopt streams + collision
house + rooms + material averages -> native.js -> bake.cpp -> open / closed fields
src/materials + maps + material masters -> color, normal and packed surface data
compile.js -> either offline HTML or modular/index.html and three local scripts
decode + residency -> WebGL2 -> facade, mirror, probes -> HDR display -> controls
snapshot from browser -> reference/trace.py -> Mitsuba CPU -> differential review
```

Units are metres, +Y up and +Z toward the garden. Geometry includes float positions, normals, UVs, indices and instance transforms. See core/layout.js, core/encode.js and core/decode.js for the length-prefixed little-endian record. The browser owns typed arrays after decoding. Native input and probe layouts live in core/native.js, bake.cpp and core/probes.js. Authored color is sRGB. Shading, masking and intermediate radiance are linear. A primary-camera visibility test must yield to the reflection cameras and shadow refreshes. Optional trees have a separate residency policy. Only the original house and room geometry feeds the native interior volume. Exterior contextual objects participate in runtime shadows, probes, facade views and Mitsuba.

Copy scenes/arroyo.json to scenes/custom.json and give it a unique id such as Sienna. Change params.windowWidth to 1.95 and resources.grove to mesh. Run `node compile.js scenes/custom.json --preview` then `node tests/smoke.js Sienna-preview.html`. Check sightlines, shadows, block clearances and probe positions before a full bake. Garden positions, wet room and entry occlusion remain plan-specific. The solar coating is approximate. No arbitrary floor plan, automatic reconstruction, continuous time of day or measured product glazing is implied.

## Reproduce the checks

Run `sh tests/prepare.sh` for the profiles and Chrome stills. Check proof/freeze.sha and proof/compact.sha against local files. A new binary needs its own freeze and fresh acceptance cameras. The bundled poses are replayable regressions after their first use. Run `sh tests/release.sh` in a separate copy (it regenerates the captured stage evidence) for the isolated stages, geometry comparison, UI routes, semantic and motion checks, and FFmpeg film. See reference/README.md for CPU comparisons. Run `reference/.scratch/venv/bin/python gaussian/compare.py` after both the orchard and Gaussian runs. The distant tree crowns are original authored mesh and compact Gaussian representations, without learned reconstruction. The reference uses mesh trees.

The comparative route harness expects a separate ../Ceiling/Solstice.html. Benchmark that only in the original lab or supply the same earlier file there. Other historical utilities refer to prior editions. Use the commands here for Arroyo. Original authority manifests are retained for their first two locks. Use the separate revision manifests for downstream review. Private photographic references, review gallery, test captures and lab ledger are outside the authoring package except for revision evidence. No external release or artistic sign-off.
