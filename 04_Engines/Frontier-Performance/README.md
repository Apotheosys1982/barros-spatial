# Frontier Ground • Performance Recovery

FG-PERF-002 is an isolated local performance revision of Recreation & Imagination. No online publication or change to the existing launcher. The standalone runs without a server. Open dist/index.html in a WebGL2 browser, choose a tabby, press Play, then use Outings. Escape releases the pointer. Try the garden trampoline, kitten court, Bluebird rooftop, or any of twelve treehouses. Use the displayed E or H action or tap its label. In Bird mode, launch with F or the splash control and cycle guests with Tab. The lighting and furniture editor uses the existing save schema.

## Inspection

* BLACKBOX.md records findings and limitations. MEASUREMENTS.md has paired timing, subsystem switches, stress data and memory tables.
* comparison.html is an offline split-view album. Drag the divider, use the dropdown, or press the arrow buttons. VISUAL.md records human-readable review notes.
* Frontier-15min.mp4 is a real-time silent screencast of an automated offline session. Check evidence/sustained.json for raw timing. The video frame rate is deliberately separate from the simulation timing.
* SIMULATIONFORGE.md explains the scheduler, assets, invalidation and integration boundary. HABITAT.md covers persistence.
* scope.json tracks this order. qualifications.csv preserves the 208 previously open lines one by one. Count lines as document addresses, not features.

## Restore and build

Preserve the archive's directory structure. Open 04_Engines/Frontier-Performance. Use Node 22 and npm. The exact dependencies are pinned in package-lock.json.

    npm ci --no-audit --no-fund
    npm run build
    shasum -a 256 dist/index.html
    node tools/architecture-check.mjs
    node tools/party-bounce-test.mjs
    node src/sports-check.js

The local rebuild used npm ci --offline with a populated package cache. On a new computer npm may need network access once. The standalone game does not. Use the hash in evidence/reproduction.log. The original standalone is ../WorldForge/dist/index.html. The expansion checkpoint is ../Frontier-Recreation/dist/index.html. Export custom interiors before changing file paths. If needed, import that backup in the new location. Browser storage for local files depends on path and profile. Keep the originals separate to roll back.

## Repeat the measurements

Run tests in a copy because they write evidence in place. Use a local installation of Google Chrome, ffmpeg and ffprobe. These scripts target macOS and use pmset, osascript, sysctl, memory_pressure and ps. The matched route runs with Playwright and Chrome at 1280 × 800. The baseline instrumented build needs Node dependencies resolvable from ../Frontier-Recreation, for example by running npm ci there. The two shipped HTML files used in the comparisons require no rebuild.

    node tools/cadence.mjs
    node tools/foreground.mjs WorldForge Frontier-Recreation
    node tools/rates.mjs
    node tools/probe.mjs
    node tools/probe.mjs after
    node tools/soak.mjs
    node tools/endurance.mjs
    sh tools/verify.sh
    node tools/light-trade.mjs
    node tools/foreground.mjs WorldForge Frontier-Recreation Frontier-Performance
    python3 tools/album.py
    node tools/album-check.mjs
    node tools/outdoors.mjs
    node tools/batching.mjs
    python3 tools/check-results.py > evidence/checked.json
    python3 tools/carry.py
    python3 tools/report.py
    python3 tools/package.py --rebuild

Do not overlap heavy browser jobs. Inspect evidence/runner.log for every exit code. Diagnostic switches only exist in the probe bundle. No switch is required to play. The paired run alternates recording and ordinary cadence before the repeated route. Verify frame delivery under your normal power and display configuration before extrapolating results. Reassess visual and performance notes before refreshing scope.json with tools/registry.py. Run ../../scope and review any outstanding alerts. The old and new ledger inventory files are independent.
