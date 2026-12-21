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

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/CapabilityForge/MeshForge` (1,910,652,715 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/CapabilityForge/MeshForge --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MeshForge-V0.4`. Use the complete development profile for builds spanning multiple roots.

Run `python3 -B 04_Engines/CapabilityForge/EI/inventory.py reconstruction` as an initial check. Compare archived local TripoSR baselines and HD meshes. Gated weights and hosted inference are separate dependencies. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include blender, tripo.
