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
