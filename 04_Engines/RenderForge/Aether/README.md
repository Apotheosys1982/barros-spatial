# Aether Observatory · RenderForge 0.1.0

Open Aether.html in desktop Chrome. Click Explore to enable wind and controls. Click the canvas to recapture the pointer after Escape. WASD walks, Shift increases speed, E operates the terrace doors from anywhere, L switches practical lights, N blends sunset and night, M mutes, V runs a 25-second camera sequence, C opens Studio. Drag the scene in Studio to look around. The film button runs live shots. The separately scored MP4 uses those cameras.

Start in the glass lodge facing the dome. Walk forward for the instrument. Walk backward through the open doors onto the terrace. In Studio adjust the telescope pointing, which drives the slit, change exposure, scrub dusk or enable time lapse. Save stores four sliders locally. Export scene downloads editable JSON. Use node compile.js summit.json to rebuild from that export.

## Rehydrate

Use Node 22.22.3, npm, Chrome with WebGL2, FFmpeg with libx264 and AAC, and FFprobe. From this directory run

    npm ci --ignore-scripts
    node compile.js
    node test.js
    node film.js
    ffprobe -v error -show_streams Aether.mp4

Compilation uses the included WASM. For native changes follow native/README.md. sh rebuild.sh installs both locked trees in a temporary directory and compares freshly compiled bytes with the stock release. Development requires network access for uncached tools including about 104 MB of LLVM. Playing requires no server or downloads. Keep NOTICES.txt with the HTML. Rendered art, geometry, shader functions and score were authored here. The operator's eight pictures guided design only. No LYGIA or copied production artwork.

## Extension contract v1

world.json drives world parameters, plugin order, controls, quality and five shots (from, to, target). Coordinates are metres, +Y up and −Z forward. Edit under version control. capabilities.json is the trusted module allowlist. Register a named JS export with the same identifier as the key. Each factory receives (scene, block) and may asynchronously return a per-frame state consumer. block(x,z,width,depth,yawRadians) registers a fixed obstacle. Add new animated interactions in engine.js and test matching physics. The current shell requires the three built-in plugins. To add a backend implement the size and render interface in backend(), adapting Three-specific assets and environment capture. Only WebGL is implemented.

The compiler validates inputs and dependencies, expands local GLSL includes, specializes octave count and bloom, embeds binary terrain code and bundles the selected generators via esbuild. Geometry and material generation run on load. GLSL links on the actual GPU. node compile.js world.json mobile selects fewer octaves, lower shadows and no composer. This overwrites Aether.html, so rebuild summit before release. Adaptive resolution steps down after slow 120-frame windows. UI and tests target desktop.

## BLACKBOX · local engineering scope

See evidence/results.json, evidence/rebuild.log, native/benchmark.json and the two FFprobe text files. Chrome offline test exercises launch, Creator persistence, lamp toggle, five camera views, closed door, moving gate, terrace limits and return to the telescope. The camera reached z=13.665 against the shut door, 17.680 at the railing and 2.475 at the telescope base. No observed HTTP requests or page/shader errors. Chrome reported autoplay restrictions before gesture. Sound quality was not independently auditioned.

Apple A18 Pro, 8 GiB, ANGLE Metal. At 1280×720 the fixed chamber view averaged 60.08 FPS with bloom and 60.00 direct over 90 frame intervals each following 15 warmups. P95 was 17.2 and 17.4 ms. These short display-limited samples do not establish worst-case performance. Browser terrain kernel 10.4 ms. Native benchmark compares 146,160 positions with a zero maximum difference. Full clean build matched HTML and WASM bytes. Browser footage was sampled at fixed 24 Hz and encoded offline, separate from performance testing.

## Breakdown and limits

Compare evidence/wire.jpg with evidence/beauty.jpg. Merged meshes form the telescope and retreat. The floor, upholstery and summit use procedural detail. Dynamic directional shadows, local lamps, sky probe and hemisphere fill approximate indirect light. Glazing uses transparency and sky reflections without traced interior reflections. Clouds are a layered procedural surface, not full volumetric transport. First-pass ridges obscured the horizon (evidence/rev1). A lowered saddle and revised cameras expose the sunset. A floating-point view control interpolates twilight. Sky reflections refresh at intervals. No landscape hiking, astronomical data service, moving furniture or alternate renderer. Collision uses a Rapier kinematic capsule and simplified architectural bounds. Minor details are visual only. Quarks specks vary between runs. Studio is a parameter editor, not a freeform modeler. The 16-second silent walkthrough uses keys and scripted view rotation in one continuous take. The launch trailer uses five cuts, original synthesized music and live-engine geometry. The downloadable prototype has no external release or AAA certification.
