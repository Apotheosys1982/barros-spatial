# RenderForge V2 candidate · BARROS Spatial IR 1.0

The current candidate is Continuity, a Solace edition with a smooth distance transition for the planar bathroom mirror. Solace-V2 is the frozen comparison. Courtyard demonstrates the longer west room, deeper deck, shifted seating and wider bronze bay.

Start in the directory containing this file. Use a writable local folder, macOS arm64, Node 22.22.3, npm 10.9.8, Chrome, Xcode command line tools (C++17) and Python 3. The site runs offline by opening Solace-V2.html in Chrome. Walk with WASD, drag to look around, click Floor plan to jump, H for controls. No server. A local browser profile with WebGL2 and half-float framebuffer support is required.

## Restore and exercise

Use npm ci --offline --no-audit --ignore-scripts --no-fund with a populated npm cache. On an authorized machine with network package access omit --offline. Nothing needs a service key. Never run multiple writers against the same store. No parent project paths are required for these commands.

```sh
node studio/kit-check.js
node compile.js --preview
node tests/smoke.js Solace-V2-preview.html
node compile.js
node tests/smoke.js Solace-V2.html
node check.js
node compile.js scenes/continuity.json
node tests/smoke.js Continuity.html
FILE=Continuity.html PREFIX=latest- node check.js
shasum -a 256 -c proof/mirror-path.sha
node tests/optical.js
node tests/optical.js Continuity.html
node compile.js scenes/courtyard.json
FILE=Courtyard.html PREFIX=court- node check.js
node tests/smoke.js Courtyard.html
```

Preview runs both transport states at 2 samples, then appends -preview to the file stem. Use preview for clean-room interface testing. For a new configuration copy scenes/solace.json to scenes/your-choice.json. Supply a unique alphanumeric id and edit params within scenes/schema.json limits. Set length in metres, terrace depth, windowWidth, frame (bronze or iron) and sofaOffset. Use node compile.js scenes/your-choice.json --preview then node tests/smoke.js YOURID-preview.html. Test the navigation UI via FILE=YOURID-preview.html PREFIX=yourid- node check.js. The proof directory contains the compile timings, cache hits and check results. A supported input envelope cannot guarantee a clear path for arbitrary combinations. Inspect the output. Keep trial labels distinct. The UI map is a location diagram.

Changing the IR recompiles dependent outputs in a fresh Node process. Input is a trusted local document. The compiler accepts one versioned family of houses. Assembly descriptions, material IDs and art locks constrain custom production geometry. Editing prose cannot invent a mesh. Use the compiled plan for final placements. It uses +Y up, +Z south, metres, extrusion of the west lounge and deck with a fixed east wet core. Source art and legacy locks describe the inherited design. They do not certify the new edition. The schema file declares structure and supported controls. core/ir.js additionally checks routes, references, camera IDs, resource order, parent cycles and ranges. Do not reorder material slots. See materials/README.md, studio/kit-review.md and tests/semantic.md.

## Qualification

- node tests/cache.js exercises a throwaway two-sample store. node tests/semantic.js checks annotated image regions against Solace-V2.html. node tests/passes.js emits diagnostic layers. No numeric gate authorizes a visual release.
- node verify.js requires 4K framebuffer memory. node inspect.js checks navigation. node tests/endurance.js takes over 15 minutes. node walk.js requires local ffmpeg with libx264. Run heavy jobs serially. 
- node tests/interchange.js then node tests/backends.js qualifies an assembly. node materials/testbed.mjs runs the material controls. See reference/README.md for independent Mitsuba 3.9.1 CPU rendering and dependency pins. No Mitsuba or development packages are required at playback.
- Keep all reviewed outputs isolated. After two failures change the construction or rendering method. The original sealed camera suite is now regression evidence. Reserve fresh withheld poses before the next correction.

## Shared entry points

Use the named exports in engine.js from Node. compile(document) validates and projects a scene, and produce(document, options) builds both light fields and the interactive product. The public recipe order and kit name are part of the v1 family contract. Stable object tags combine an assembly and local node index for one mesh revision. Rebind features on topology changes.

Use library('Solace-V2', materialFactory) after compilation to load verified source meshes from the local content cache. materialFactory(key, tint) supplies a Three material. Give assemble an array of assembly IDs and options with a unique instance name, translation in metres and yaw in radians. It shares geometry by reference, rotates whole-zone collision rectangles and keeps per-instance IDs separate. Individual parts expose partial collision coverage and require new boundaries. New placements require relighting. Run node tests/library.js after both normal builds. Run node tests/loft.js after the first regular build for the two-storey section, stair clearance, lighting and secondary kit consumer. This is a section test, without a residential code or structural review.

Run node tests/captures.js to retain four linear half-float cube maps and two hero material channel sets for repeat inspections. The cache keys include the frozen release, browser version and extractor. At playback, room probes are built at launch and the vanity mirror renders on demand. Run node tests/endurance.js in its own session and keep the computer awake for the full test. Preserve interrupted logs separately. Comparison results and project ledger live beside the unpackaged candidate.


## Final revision checks

Set RF_THREADS=2 to reduce CPU contention while baking. Use FILE=Continuity.html node verify.js to measure framebuffer and native stills, node tests/endurance.js Continuity.html for one continuous run, and node walk.js Continuity.html to encode a deterministic 39-second 24 fps camera pass. Video timing is independent of live performance. The held-out comparison at reference/ was captured before the mirror transition change. After reproducing the frozen reference suite on Solace-V2, run node tests/regression.js to compare Continuity to those saved images. The transition-specific test also checks a reversed independent aisle route. All these views are now development evidence. New changes need fresh blind evaluation.
