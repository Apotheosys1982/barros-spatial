---
name: barros-v1-atlas
description: "Connect independently reconstructed motion examples without assuming shared topology."
---

# PoseAtlas

Connect independently reconstructed motion examples without assuming shared topology.

## Dependencies

Use board-frame GLBs, semantic handles, sparse per-vertex weights, pairwise residuals and the fixed-rate simulation.

## Demonstrated in ALPINE

The runtime uses 13 whole surfaces and 20 transition pairs. The matched race exercises 48 pose changes.

## Procedure

1. Read flow.js. Select glide, carve or load on the ground and timed posture knots from the active flight, grab and recovery state.
2. Transform both surfaces toward the common landmark frame. Use bridge.py in a copy to diffuse symmetric nearest-neighbor residuals. Keep original indices and UVs.
3. Display the dominant surface with weighted displacements and cuff stabilization. Preserve control interruption and world spin. Compare the exact adjacent ticks before and after each switch.

## Limits

This is discrete surface selection with fitted transition geometry. It can still change stripes, graphics and silhouette at switches.

## Failure to avoid

Direct vertex interpolation across unrelated meshes is invalid. Holding the lower area too rigidly increased mean switch distance to 15.92 mm.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-011/lab/src/flow.js`
- `04_Engines/CapabilityForge/MF-ALP-011/lab/src/poses.js`
- `04_Engines/CapabilityForge/MF-ALP-011/src/bridge.py`
- `04_Engines/CapabilityForge/MF-ALP-011/proof/switches.json`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/CapabilityForge/MF-ALP-010` (1,738,182,231 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/CapabilityForge/MF-ALP-010 --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/Heel-Grabs-153`. Use the complete development profile for builds spanning multiple roots.

Run `node src/heels-test.mjs` as an initial check. Verify the M01, M02, S01 and S02 archives before decoding. Check the held pose and the interrupted blend. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include motion, identity.
