---
name: barros-v1-identity
description: "Normalize the same athlete across distinct 3D poses using equipment and anatomical landmarks."
---

# CharacterIdentityLock

Normalize the same athlete across distinct 3D poses using equipment and anatomical landmarks.

## Dependencies

Use the shared identity_lock.py, NumPy, SciPy, welded adjacency, a protected master and the sport-specific profile.

## Demonstrated in ALPINE

In the 011 replay mean symmetric nearest-vertex change dropped from 14.71 to 12.22 mm across 48 switches. P06 stayed byte-identical.

## Procedure

1. Measure shell, central deck, boot sections and local garment spans in metres. Protect the master. Define signed landmark rows with target lengths, uncertainty, mobility and hard pins.
2. Use solve to fit links, diffuse the correction field on welded vertices and restore UV duplicates. Keep glove corrections tied to the cuff and avoid moving grab contacts.
3. In 011 run bash src/py src/check_solver.py. Inspect measurements.json, both sides of every switch and the matched inspection views. Record residual panel and material differences.

## Limits

The solver does not infer hidden anatomy. The distance includes genuine motion, omits texture changes and cannot prove visual continuity.

## Failure to avoid

Scaling the whole bounding box erases crouch. Treat obscured elbow-to-glove chords and garment masks as uncertain.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/MotionForge/identity_lock.py`
- `04_Engines/MotionForge/identity_lock.md`
- `04_Engines/CapabilityForge/MF-ALP-011/src/check_solver.py`
- `04_Engines/CapabilityForge/MF-ALP-011/proof/measurements.json`
- `04_Engines/CapabilityForge/MF-ALP-011/BLACKBOX.json`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/MotionForge/identity_lock.py` (1,316 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/MotionForge/identity_lock.py --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MF-ALP-013`. Use the complete development profile for builds spanning multiple roots.

Run `node src/continuity.mjs` as an initial check. Measure helmet, boots and binding positions in board space. Inspect the grip and wrist separately from solver error. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include art, atlas.
