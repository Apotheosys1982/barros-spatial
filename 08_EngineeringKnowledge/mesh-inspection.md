# Triangular OBJ inspection capability contract

Version 1.0.0. Use `python3 04_Engines/GeometryForge/inspect_obj.py MESH.obj --units m` with a triangulated OBJ whose coordinate units come from a traceable manifest. It reports finite XYZ, index validity, bounds, dimensions, edge-connected components, coincident indexed faces, exact zero-area faces, edge incidence, inconsistent edge winding and signed volume conditional on closed oriented edge incidence. Source input remains unchanged, and geometry-only parsing ignores material libraries and textures.

The check uses raw indexed topology. It leaves near-degenerate tolerance, vertex welding, split normals, self-intersections, non-manifold vertices and semantic component correspondence to downstream verification. It does not certify watertight manufacturing geometry. Positive forward references, polygon triangulation and vertex colours require preprocessing or another parser.

Verification exercises analytic dimensions and signed volume, an open surface and out-of-range indices. Roll back to the previous Git version and retain later receipts as evidence.
