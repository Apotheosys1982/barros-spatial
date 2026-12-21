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

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/CapabilityForge/BlenderForge` (475,679,386 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/CapabilityForge/BlenderForge --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MF-ALP-011`. Use the complete development profile for builds spanning multiple roots.

Run `python3 -B 04_Engines/CapabilityForge/EI/inventory.py Blender` as an initial check. Check Blender version and the isolated profile. Compare board-space measurements before exporting a new derivative. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include mesh, identity.
