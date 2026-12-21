---
name: barros-v1-art
description: "Preserve approved artwork and distinguish a technical pass from operator approval."
---

# ArtisticAuthority

Preserve approved artwork and distinguish a technical pass from operator approval.

## Dependencies

Retrieve the original reference registry, selected artistic anchor and applicable production contract.

## Demonstrated in ALPINE

The held Weddle from 008 survived 010 and 011. The game milestone was accepted with explicitly deferred defects.

## Procedure

1. Record the original file digest, view purpose and accepted scope. Keep crops as derivatives.
2. Use python3 09_Verification/art_gate.py 04_Engines/CapabilityForge/MF-ALP-008/art.json --through 5 to inspect the historical lock. For new work follow its own gates.
3. Review the complete rider in matching rear, side and close views. Record the actual operator decision separately.

## Limits

No blanket artistic approval transfers to a new pose, athlete or asset.

## Failure to avoid

A technically functional TripoSR athlete failed the visual test. A close-up of a shoulder cannot serve as another complete reconstruction view.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `01_Protocols/art-authority.md`
- `04_Engines/CapabilityForge/MF-ALP-008/art.json`
- `04_Engines/CapabilityForge/MF-ALP-010/manifest.json`
- `04_Engines/CapabilityForge/MF-ALP-011/proof/Compare-54.jpg`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `01_Protocols` (50,607 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 01_Protocols --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MF-ALP-008`. Use the complete development profile for builds spanning multiple roots.

Run `python3 -B 09_Verification/test_art_gate.py -v` as an initial check. Check the locked views against the accepted pose. Stop on changed dependency hashes. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include identity, atlas.
