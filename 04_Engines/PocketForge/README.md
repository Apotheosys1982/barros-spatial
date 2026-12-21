# Lanternwood • The Sky Letter
PocketForge 1.0 · PF-PIXELDIORAMA-001 · Local review build

Open **[Lanternwood](dist/Lanternwood.html)** in a WebGL2 browser. The HTML file includes the artwork, script, story, shaders and score. You can move that file alone. No server or login is needed. For a phone, use a browser that actually executes local web apps. Some file previewers display only a static page.

**The story.** A letter arrives with nothing written on it. Pip, Starling Square's smallest courier, needs running water, three bells and a very good telescope to find out who sent it.

|Action|Desktop|Touch|
|---|---|---|
|Walk|WASD, arrows, click ground|Drag, or tap the path|
|Run|Hold Shift while moving|Drag beyond the inner radius|
|Visit a place or person|Click a name or pick it in Journal|Tap a name or choose it in Journal|
|Nearby action|E, Enter or Space|Tap the bottom prompt|
|Journal|J or click the objective|Tap Journal or the objective|
|Pause and settings|Escape or pause|Tap pause|
|Extra poses|Q sits, Space jumps away from prompts|Use the resting spot at Moonwell|

Start with Thimble, the rabbit near the bridge. The journal lists destinations on the current map. A gold star marks the suggested objective. Settings include sound, zoom and soft focus. Progress saves locally every few seconds, on activity and when paused. A new adventure asks before replacing a save. Normal browser storage rules apply.

<details><summary>Route and puzzle solution</summary>

Visit Hollow Crown, then enter the post room for the brass key. Return downstairs, optionally collect the first stamp, and walk back to the square. At Ribbon Mill turn the wheel twice. The second stamp is across the channel. Back in the square visit the Glass Orchard and ring high, low, middle. Visit the library for the pressed journal. The moth path leads to Moonwell and the third stamp. Return to the square and take the hill path. Read the letter under the stars. You can keep exploring after the closing card.

</details>

## Explore the engine

- [Visual lab](dist/Laboratory.html) lets you walk around Starling Brook with WASD and vary the camera, light, shadows, filtering, focus and sprite resolution. H hides the control panel.
- [Comparison gallery](dist/Gallery.html) includes the split-view studies and step-through character sheets.
- [World editor](dist/Editor.html) includes the eight-area adventure. Choose New or import [Spruce Landing](data/agent.json) to start a separate world. Use Playtest and the pause menu to return to editing. Export often. Local Save is one editor slot.
- [Engineering handbook](Handbook.md) gives exact authoring, lifecycle and host contracts. [Blueprint](Blueprint.txt), [inventory](Recovery.md), [asset sources](Provenance.md), [visual review](study/qa.md), [measurements](Measurements.md) and [technical receipt](BLACKBOX.md) record decisions and open qualifications.

## Rebuild in an independent directory

The three programs and gallery in dist run offline. For source work use Node 22 with npm and Python 3.11 or later. The browser tests expect locally installed Google Chrome. Video capture additionally uses ffmpeg and ffprobe. The original working tree shares dependencies with a sibling via a symlink. Do not run npm ci through that link. The zipped project has no node_modules. Extract a new directory and run these commands from PocketForge.

~~~~sh
npm ci --no-audit --no-fund
npm run build
npm test
python3 tools/scope.py scope.json
~~~~

If all packages are cached add --offline to npm ci. No build step needs an external art service. npm run reproduce uses a separate temporary directory and the offline npm cache. It checks bit identity of the generated HTML, world files, schema and asset manifest against the working tree. A new esbuild version, browser capture or edited story can legitimately change digests. Hash checks do not transfer approval.

Keep the evidence-bearing copy unchanged. To retest, use another copy. node tools/regression.mjs exercises keyboard, touch emulation, lifecycle, sprite registration and the gallery. node tools/play.mjs completes the map sequence. node tools/editor-test.mjs makes a new level, exports data/edited.json and verifies reimport. Add --video to record it. node tools/walkthrough.mjs records the playthrough through visible UI. Run these one at a time. node tools/cost.mjs records matched short samples. node tools/release-bench.mjs exercises selected maps. On macOS node tools/endurance.mjs runs about fifteen minutes with periodic memory queries. It measures the current HTML, so always keep the digest with its report.

Source changes are local until the operator approves release. No credentials, hosted service or host-game modification are part of this package.

[Watch the continuous game run](evidence/Journey.mp4) · [Watch the editor demo](evidence/Workshop.mp4) · [Read the qualification notes](evidence/revisions.md). Verify the packaged evidence with python3 tools/audit-run.py and shasum -a 256 -c SHA256SUMS before changing any files.
