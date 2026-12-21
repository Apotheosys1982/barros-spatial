# Aether Observatory • Zenith 07

Local review candidate for RF-SCOPE-007. Open Aether.html in Chrome directly. The single playable has no network dependency. Review.html opens the before/after comparison from an extracted review folder beside evidence, art, design and the playable. The HTML comparison uses stills of the working engine. The independent visual review is in evidence/independent.md.

Select Explore. WASD and mouse move and turn, Shift runs, E opens the terrace, C opens the telescope controls, M mutes and V switches cinematic mode. H frames the fireplace and J frames the sofa. G toggles diffuse bounce, B direct, O occlusion and I cycles debug channels. The time and exposure are fixed. The direct switch is a diagnostic, so emitters, sky and precomputed reflections remain visible. Switches on the physical console are modeled detail. Use C to change azimuth and elevation.

The top-row keys 1 through 0 frame the ten assets in order. Start with 1 for Meridian, then 2 sling chairs, 3 table, 4 hearth, 5 shelves, 6 telescope, 7 console, 8 pendants, 9 glazing and 0 wall. Press the same key or click the canvas to return to walking.

## Rebuild

With Node, npm, Python 3 and shasum available, run these commands from the extracted folder.

    npm ci --ignore-scripts
    node compile.js
    node station-test.js
    node test.js

The first install may require registry access. On this machine npm ci --offline --ignore-scripts used its populated cache. The browser scripts require installed Chrome. The source archive contains all five gate locks per asset and their evidence. Run sh rebake.sh with Apple clang++, Python and Chrome to rebuild the three transport profiles from the exported scene. For end-to-end checks run sh latest.sh with FFmpeg and FFprobe available. For fresh matched baseline frames node inspect.js before and node paired.js previous require ../Meridian/Aether.html. Prior captures are included. Run the independent model studio in a scratch copy via node shoot.js and node extract.js. Modified images invalidate seals. Preserve originals and use new revisions. Unpack the review package for the complete visual ledger and inspection utility. Run python3 scope.py from it. Full review copies include Aether.html, so a public server is unnecessary.

The retained sofa's original reviews, maps and construction notes refer to Meridian. The current environmental checks are in REPORT.md. No operator approval or external release is recorded.
