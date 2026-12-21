---
name: barros-v1-cinema
description: "Direct replay cameras and a HUD-free menu film from an existing performance."
---

# CinematicDirection

Direct replay cameras and a HUD-free menu film from an existing performance.

## Dependencies

Use a compatible recorded run, the game camera library, local Chrome, FFmpeg and an explicit output frame rate.

## Demonstrated in ALPINE

The release loops a muted HUD-free cut of a recorded run and provides pause, reduced motion and static fallback. The social card uses an actual trick frame.

## Procedure

1. Use the 011 standalone build as local/frozen.html in a separate 012 workspace. Generate shot samples with node src/takes.mjs. Review the full board and both arms at the cut.
2. Set lens, inclusive tick interval and step in src/takes.json. Run node src/takes.mjs --film and bash src/encode.sh. Keep the loop aligned to an adjacent tick.
3. Inspect the actual desktop and portrait crops. Stop playback during gameplay and when hidden. Check the alternate inspection view for occluded frames.

## Limits

Offline 30 fps output can use slow motion. It measures neither live frame rate nor controller latency.

## Failure to avoid

The gate hid the landing in the earlier hero shot. A second inspection angle is needed when scenery blocks a contact point.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-012/src/takes.mjs`
- `04_Engines/CapabilityForge/MF-ALP-012/src/takes.json`
- `04_Engines/CapabilityForge/MF-ALP-012/src/boot.js`
- `04_Engines/CapabilityForge/MF-ALP-011/src/landing.mjs`
- `04_Engines/CapabilityForge/MF-ALP-011/lab/src/lenses.js`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/ReplayForge` (3,744 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/ReplayForge --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/MotionForge/FinishForge`. Use the complete development profile for builds spanning multiple roots.

Run `node src/regression.mjs` as an initial check. Keep tape revision and race timing fixed. Seek backward across the finish and compare both rivals. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include motion, render.
