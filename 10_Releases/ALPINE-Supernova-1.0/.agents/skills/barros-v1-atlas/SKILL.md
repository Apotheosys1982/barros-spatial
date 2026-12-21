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
