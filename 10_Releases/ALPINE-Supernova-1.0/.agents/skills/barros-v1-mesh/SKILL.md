---
name: barros-v1-mesh
description: "Prepare same-pose reconstruction views and qualify archived 3D masters."
---

# MeshForge

Prepare same-pose reconstruction views and qualify archived 3D masters.

## Dependencies

Use the approved source sheets, per-view manifest, original archive and mesh inspectors. Begin offline.

## Demonstrated in ALPINE

The pipeline preserves image sources, reconstruction masters and separate reduced runtime derivatives for 13 poses.

## Procedure

1. Split each posture into complete views. Check handedness, bindings, shoulder continuity, edge grip and equipment count. Hash crops alongside their source.
2. Inspect alignment by deck and anatomy. Keep the raw mesh independent of Blender edits and runtime reduction.
3. Run connected geometry checks on fused assets and orbit all sides. Inspect real materials and silhouette before deciding to optimize.

## Limits

Connectedness alone does not detect duplicated limbs on a joined surface. Separate equipment may legitimately have multiple islands.

## Failure to avoid

The review exposed extra gloves and detached fragments. Never feed multiple motion stages into one static multi-view job.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-010/src/crop.cjs`
- `04_Engines/CapabilityForge/MF-ALP-010/src/connected.py`
- `04_Engines/CapabilityForge/MF-ALP-010/src/reduce.mjs`
- `04_Engines/CapabilityForge/MF-ALP-010/manifest.json`
- `04_Engines/CapabilityForge/MF-ALP-011/lab/tools/check.mjs`
