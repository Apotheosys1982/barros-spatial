# AF-EXP-001 · Local Image-to-3D Qualification

The AssetForge namespace keeps this ID distinct from FrontierLab's EXP-001 Computational Architecture. Draft work order [TS-AF-001](../00_MissionControl/WorkOrders/TS-AF-001.json). Mission Control supplies a single isolated, reference-backed object, an approved alpha image or authorized preprocessing, alternate reference views where available, explicit dimensions where required, objective criteria and authorization for dependency installation, weights and inference.

| Stage | Method and gate |
| --- | --- |
| 1. Approved reference | Validate SpatialICS, approval, checksums and derivatives permission. Freeze a reference revision with measurable criteria. |
| 2. Raw TripoSR reconstruction | Resolve a pinned arm64 Python environment and run weightless CPU import and isosurface tests. Acquire pinned model/config only after approval. Run one low-resolution CPU pilot with a bounded chunk size and mutually agreed stop thresholds. Preserve OBJ/GLB, timings, log and hashes. Only after a CPU baseline, test separate MPS stage with isolated CPU meshing. |
| 3. Independent mesh inspection | Count components, vertices, triangles, inverted/inconsistent winding, boundaries and degeneracy, and inspect bounds and source scale. Compare an external mesh verifier to the built-in checks where available. |
| 4. Geometry refinement | Preserve raw geometry and addressable semantic parts. Apply documented changes, preserve scale and compare before/after. |
| 5. Material refinement | Record UVs, texture sizes and assignments. Stage materials separately after the inference process exits. |
| 6. Three.js integration | Export and validate GLB. Test an offline or portable viewer in Chrome with explicit loading failure and interaction tests. |
| 7. Comparative rendering | Use a fixed camera, background, lights and motion-free views for controlled screenshots. Compare against the approved references. |
| 8. Resource and fidelity | Record repeated run times where authorized, peak process memory, pressure/swap samples, reserve and fidelity criteria. Submit independent verification and release decision to Mission Control. |

Proposed planning envelope for the first pilot is a 6 GiB disk budget, a 10 GiB free-space floor at start, a five-minute monitored pilot, one image, serial workload, and stop on sustained warning/critical pressure or >512 MiB incremental swap. Confirm after dependency resolution and baseline measurement. A small checkpoint and low grid resolution still require measured headroom.
