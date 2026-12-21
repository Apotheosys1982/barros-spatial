# Hero asset production

A playable object can pass a collision test and still fail its design brief. Begin at [the council contract](../01_Protocols/art-authority.md). The modeler receives qualified artwork plus a dimensioned construction specification. Select the backend after identifying the surfaces, joins, textile behavior, hinges or glazing that carry the design.

Use [the production graph](../03_Registries/art-dependencies.json) to propagate changes. A revised silhouette invalidates downstream mesh, material fit and staging judgments. A new texture can keep a verified geometric reference but requires renewed material, standalone and room checks. Re-export the actual world before any dependent light bake. Compare fixed cameras and inspect motion separately. A concept sheet, studio render and playable frame are different evidence types.

Use `python3 09_Verification/test_art_gate.py -v` to exercise the verifier's synthetic controls. The tests cover evidence integrity only. Store reviewed production examples with their projects and keep open artistic decisions explicit.
