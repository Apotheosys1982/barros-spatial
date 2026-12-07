# Verification gates

| Area | Evidence to preserve |
| --- | --- |
| Dependencies and repeatability | Versions, pinned revisions and hashes where available, clean source checkout, rerun results and any nondeterminism. |
| Mesh and scale | Finite coordinates, index bounds, duplicates, degeneracy, winding, connected components, boundary and non-manifold edges, dimensions, transforms and units. Validate topology claims within the scope of the algorithm used. |
| Semantics and surface | Component IDs survive export, PBR assignment and texture integrity, UVs and joints where applicable. |
| Rendering | Actual graphics API, shader results, pixel readback, rendered artifact, camera, materials and known gaps. |
| Interaction | Exercise ready, loading failure, fallback, selection or other declared actions in the reference runtime. |
| Fidelity | Independently review against frozen reference and scientific sources. Record views, source revisions, numerical tolerances, metrics, discrepancies and approval. |
| Resources | Wall time, peak attributable footprint, start/end and sampled memory pressure, swap deltas, storage. Record what the measuring tool counted. |
| Release | Fresh-open and offline where declared, explicit runtime requirements, source/asset version and content hashes. |

Chrome is the initial student runtime. Prefer Three.js/WebGL2 for 3D delivery, static or self-contained bundles, and feature detection with an accessible fallback. Student artifacts require neither production programs nor external inference or paid student accounts. Test each claimed browser and document loopback or static hosting where file URLs cannot load the modules.
