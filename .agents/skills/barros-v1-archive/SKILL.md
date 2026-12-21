---
name: barros-v1-archive
description: "Freeze and rehydrate a BARROS game while keeping private assets separate from a web release."
---

# ProductionArchival

Freeze and rehydrate a BARROS game while keeping private assets separate from a web release.

## Dependencies

Use a versioned folder, SHA-256 tool, authority records, editable sources, deployment receipt, the latest scope ledger and an explicit publication decision.

## Demonstrated in ALPINE

ALPINE 1.0 preserves original and derivative models, artwork, settings, comparisons, prior builds and a separate Netlify distribution.

## Procedure

1. Start from the release inventory. Verify hashes before copying into a fresh working tree. Keep signed URLs, secret material and raw masters out of public files.
2. Verify the installer, menu, gameplay, offline replay and social metadata. Only for an authorized publication use the release-specific project ID, inspect the exact web directory and deploy through the CLI.
3. Record the immutable deploy ID, limitations and previous state. Update the project receipt and inventory, inspect ./scope and acknowledge only reviewed alerts.

## Limits

The on-disk snapshot shares the same physical disk. External backup and new publication require separate handling.

## Failure to avoid

The parent folder was linked to another project. Never let implicit CLI discovery choose a deployment target. Avoid reusing an old deployment script for a different title.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-012/src/archive.py`
- `04_Engines/CapabilityForge/MF-ALP-012/src/publish.sh`
- `04_Engines/CapabilityForge/MF-ALP-012/src/cards.py`
- `04_Engines/CapabilityForge/MF-ALP-012/proof/deploy.json`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `10_Releases/ALPINE-Supernova-1.0` (6,319,560,585 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 10_Releases/ALPINE-Supernova-1.0 --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MF-ALP-012`. Use the complete development profile for builds spanning multiple roots.

Run `./barros verify --prefix 10_Releases/ALPINE-Supernova-1.0` as an initial check. Verify the freeze separately from the current rider revision. Never publish a recovery tree. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include architecture, performance.
