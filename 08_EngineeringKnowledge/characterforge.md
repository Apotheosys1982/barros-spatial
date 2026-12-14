# CF-INIT-001 engineering record

Mishellxy 0.1.0 uses the quad FBX as the editable topology source, the USDZ 4K base color as a compatible texture master, and the segmented GLB for component engineering. Original exports remain read-only and individually hashed. The [dependency graph](../07_AssetLibrary/Mishellxy/dependency-graph.json) records these choices.

## Comparative inspection

| Source | Observed geometry | Verified role |
| --- | --- | --- |
| Mishellxy.glb | 4,966,484 triangles, one mesh, 4K material channels, Meshopt and quantization | High-resolution visual reference decoded and rendered with the existing Three.js decoder |
| Mishellxy.usdz | One USDC mesh, 104,579 rendered triangles, four packaged textures including 4K albedo | Compatible albedo source. The independent Three.js USD import rendered the silhouette but produced a black material |
| Mishellxy.fbx | Binary FBX 7400 inside ZIP, 53,999 control points, 52,094 quads and 391 triangles, one UV layer | Edit master. Native polygon/UV loops exported to Wavefront OBJ |
| Mishellxy(1).glb | 137,764 triangles, 185 meshes, one PBR material, 2K channels | Spatial assembly and picking. Materials, node transforms and IDs survive grouping |
| Mishellxy(1).fbx | Binary FBX 7400 inside ZIP, 69,241 control points, 137,764 triangles, 185 geometries and UV layers | Independent confirmation of segmentation and useful interchange evidence. Native parsing was exercised, textured FBX import remains unqualified |

The alignment probe centred the models and normalized by height before testing yaw offsets against sampled segmented vertices. The dense GLB matches best at −90° (nearest-point p95 2.21% of height). The quad OBJ rotated to Y up and the USDZ both match best at 0° (p95 1.89%). These are coarse correspondence measurements among differently sampled surfaces. They establish the orientation and relative envelope. They cannot be used as a precision vertex transfer map. The asset's identity relies on the supplied originals and the rendered material comparisons.

The native FBX control-point graph has 158 islands, 3,623 boundary edges and four nonmanifold edges. Some boundaries may be authored seams. The spread of separate hair, garment and limb surfaces and the crossed seated pose make neutral-pose recovery a mesh repair and reauthoring problem. The original illustration and detached neutral orthographic views were absent.

## Material and deformation decisions

- The seated derivative uses the USDZ 4K color with the quad FBX UVs and matched baked normal, roughness and metallic maps. Both the FBX 2K map and the USDZ 4K map were rendered on the same geometry. The GLB uses a 2K base-color distribution map, 1K normal and 1K packed roughness/metallic. The 4K original remains editable separately.
- A nearest-region hard assignment and a smoothly blended five-bone scheme were tested with the same seated head and forearm motion. The hard scheme left most edges rigid but concentrated distortion at region boundaries. Affected-edge p99 absolute strain fell from 254% to 45% with blended weights and maximum measured strain from 1,458% to 137%. This test excludes edges under 0.3 mm and duplicates some shared edge samples. The local maximum confirms that this rig should stay in the small demonstration range.
- The production candidate ships one bounded seated motion clip and exposes head and forearm controls. A neutral standing mesh, shoulder/hand articulation, leg retargeting, facial animation, skin collision and animation compatibility with gait are still open. No gameplay integration is intended for Frontier Ground.

## Backend selection

The existing Three.js r187 pipeline already supports local USD geometry, glTF export, Chrome rendering and the Meshopt decoder. This commission verified the dense compressed source and intentionally ships core glTF derivatives so the existing shared loader can consume them without a configured Meshopt decoder. [Khronos Meshopt extension](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_meshopt_compression/README.md)

The USDZ supplier material was restored through its packaged images rather than its translated shader. Native Blender CLI was absent. Blender or a dedicated retopology tool would be relevant for manual island repair and a neutral production rig. Tripo Studio MCP documents remote rigging and animation under an authenticated Studio account. This local commission used no service account, model uploads or paid backend. [Tripo Studio MCP documentation](https://www.tripo3d.ai/product-doc/studio/mcp/mcp-guide)

## Verification and reuse

[Native inventory](../09_Verification/characterforge/source-inventory.json), [browser source and deformation comparison](../09_Verification/characterforge/browser-source-comparison.json), and [studio execution](../09_Verification/characterforge/studio-qa.json) bind technical results to tested inputs. The work order remains available for Mission Control acceptance. Reuse the intake hash procedure, native FBX polygon handling, offline viewer, versioned group rules and shared asset placement test on later commissions. Supply per-character grouping and pose calibration rather than carrying Mishellxy's bone landmarks to another character.
