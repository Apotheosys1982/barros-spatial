# RenderForge V2 • Solstice
Solace Garden Residence, RF-CEILING-011 revision 4.0. Open Solstice.html directly in offline Chrome after compilation. Choose the guided route, use the plan to enter a room, or drag to look and use WASD to walk. H hides controls. Use the plan for rendering quality and canopy. No runtime installation, uploads or service keys.

## Recover
Start with an empty working directory containing the extracted sources. The verified environment is macOS arm64, Node 22.22.3, npm 10.9.8, Google Chrome, Xcode command-line tools with a C++17 compiler and Python 3. Run all commands from here. npm offline mode needs a populated cache. Otherwise provision the pinned dependencies from an authorized package source. The standalone product itself needs only Chrome with WebGL2, floating-point targets and gzip stream decoding.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node compile.js --preview
node tests/smoke.js Solstice-preview.html
node compile.js --modular
node tests/smoke.js Solstice.html
FILE=Solstice.html PREFIX=latest- node check.js
node tests/semantic.js Solstice.html
node tests/mesh.js
node tests/library.js
```

Each build names the HTML by the scene ID and writes generated/ and proof/. The CLI defaults to scenes/solstice.json. Preview uses two samples per state and is for integration checks. Use full closed and open fields for lighting comparisons. Use one writer per cache and keep inputs fixed while building. RF_THREADS controls native threads from 1 to 8. The modular profile needs index.html plus the three adjacent JS files in modular/. Loading uses local scripts and gzip streams. The base scene decodes in sequence at startup because all four probe captures require surrounding objects. Only the optional canopy can presently be evicted.

## Make a variant
Copy scenes/solstice.json to scenes/custom.json. Change id to a unique safe name such as Sienna. Change params.windowWidth to 1.95, params.length to 9.25 and resources.grove to mesh. Keep the other fields intact. Compile and verify with the same ID.

```sh
node compile.js scenes/custom.json --preview
node tests/smoke.js Sienna-preview.html
```

Read scenes/schema.json and core/ir.js for ranges. Raised floors, unrelated floor plans and automatic reconstruction from images are outside the courtyard kit. Assemble independent components through engine.js. Keep new trials separate from sealed fixtures and reviewed distributions. If a method fails twice, isolate the variable and reassess. Suspend the method on a third equivalent failure, retain diagnostics and change representation or algorithm.

## Optional tools and qualification
Use Python 3.12 and dependencies in reference/req.txt in reference/.scratch/venv. See reference/bootstrap.sh for provisioning with uv on an authorized machine. All primary materials and the packed Gaussian crown are already present. To rebuild the windbreak from original geometry use node gaussian/bake.mjs and node gaussian/verify.mjs. Mitsuba traces equivalent mesh geometry without consuming runtime irradiance. The original mesh is the proxy for the three foliage comparisons. The analytic atmosphere, glass projection, shader sheen and indirect field differ across renderers. Light changes in holdout tests deliberately perturb direct energy only. They do not simulate dynamic GI.

```sh
reference/.scratch/venv/bin/python materials/pack.py
node compile.js --compact
node tests/residence.js
sh tests/isolate.sh
shasum -a 256 Solstice.html > proof/freeze.sha
sh tests/release.sh
node gaussian/test.mjs Solstice.html
python3 reference/suite.py development
reference/.scratch/venv/bin/python gaussian/compare.py
python3 reference/suite.py holdout --freeze "$(awk '{print $1}' proof/freeze.sha)"
node tests/regression.js Solstice.html
FILE=Solstice.html node verify.js
node tests/endurance.js Solstice.html
```

Run benchmarks alone. Film production needs FFmpeg and ffprobe. The independent, optics and textile directories include evidence-specific instructions. Historical comparisons need the untouched sibling V2 release. See skill/SKILL.md. An existing holdout is a regression view after first inspection. Seal new views before tuning a future edition.

## Interfaces

```text
Locked art + IR → core/ir.js → zones → RF Mesh 2 → scene graph → WebGL2
                                  ↓                   ↓
                         native triangle ABI      snapshot + camera
                              ↓                        ↓
                         C++ BVH → probes         Mitsuba → comparison
plant model → six RGB-D views → packed crown → optional garden layer
```

The Node entry point is engine.js. compile validates a document. produce accepts a scene and options including cache, label, preview and compact. library reconstructs named mesh assemblies with their barriers and caller-supplied materials. The GPU and independent renderer are separate consumers. The Node assembly API excludes the camera-dependent radiance layer.

RF Mesh 2 starts with a little-endian uint32 JSON byte length. Each attribute descriptor declares encoded offset, encoded and decoded byte counts, stride, scalar type, scalar count, item width and optional triangle-index codec. Validate before allocation. Exact bitwise tuples preserve normals and UV splits. Meshoptimizer can cyclically rotate triangle corners while preserving winding. Local vectors use scale, quaternion then translation followed by the parent transform. Units are meters and Y is up. The camera points down local negative Z. Matrix arrays are column major. JS and C++ interchange finite little-endian float32 fields. See core/native.js and bake.cpp for the 18-float record and optical sentinel, plus core/probes.js for the 32-byte lobe. Color masters are sRGB. Normals, masks and working light are linear. Typed arrays own their copied data after the WASM decoder returns. The resident manager releases only optional grove geometry and materials. Exclusive full-scene resource ownership ends with page teardown.

Use tests/release.sh for final offline checks after generating all profiles and freezing the file. tests/residence.js compares profiles and accelerates only the dormant expiry clock. Tests use writable disposable working directories. Never overwrite an existing signed-off edition. The command to reproduce the editable package is python3 source.py.
