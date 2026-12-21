---
name: barros-v1-blender
description: "Evaluate registered 3D posture corrections in an editable Blender project."
---

# BlenderForge

Evaluate registered 3D posture corrections in an editable Blender project.

## Dependencies

Use Blender 4.5, Python with NumPy and SciPy, source GLBs, UVs, landmark weights and the 011 adapter.

## Demonstrated in ALPINE

Headless Blender created editable additive keys and evaluated the corrected geometry for twelve poses. P06 remained untouched.

## Procedure

1. In a derivative working copy inspect Supernova-Identity.blend. Toggle one whole pose at a time. Zero all three keys to recover the registered basis.
2. Run lock.py through the src/py wrapper before bash src/blender blend_lock. Keep the existing master safe from overwrite.
3. Read evaluated positions with export.py, retain indices and UVs, update tangent frames and confirm connected components. Compare with the original under identical views.

## Limits

The build processes registered whole surfaces. Separate role-specific skinning is needed for arbitrary skeletal motion.

## Failure to avoid

UV seam duplicates can separate under independently calculated offsets. Weld by position for field diffusion and preserve the UV vertex mapping.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-011/src/lock.py`
- `04_Engines/CapabilityForge/MF-ALP-011/src/blend_lock.py`
- `04_Engines/CapabilityForge/MF-ALP-011/src/export.py`
- `04_Engines/CapabilityForge/MF-ALP-011/proof/blender.log`
