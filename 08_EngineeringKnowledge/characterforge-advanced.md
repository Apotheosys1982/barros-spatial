# CF-EXP-002 experiment notes

The expanded rig reuses the original seated quad source, UV layout and textures. The original five-bone setup is preserved in CharacterForge 0.1.0. Version 0.2.0 adds a torso and wrist joint, activates the neck and upper arm in its editor, and preserves head and extended forearm controls. The seven bones include one root with six exposed single-axis controls.

The rig permits torso lean ±4°, neck tilt ±5°, head rotation ±12°, upper-arm lift ±4°, forearm lift ±9°, and wrist flex ±10°. The ranges are experimental and deliberately small. The seated source's contacts and seams still make the forearm and shoulder the most sensitive sites. Measure the motions on the actual exported GLB before extending the ranges.

## Geometry and texture tests

The [deformation receipt](../09_Verification/characterforge-advanced/browser-source-comparison.json) measures edge stretch under both signs of each control, under a combined pose, and under competing rigid assignment. Edge length ratios quantify geometric stretch that also stretches the baked texture. The test excludes edges under 0.3 mm and uses UV-split vertex indices, so some seam edges appear twice. Changes in triangle normal sign are an orientation-change diagnostic and do not establish self-intersection.

The neutral-pose trial pivoted the crossed raised leg through two additional experimental joints on the existing continuous seated surface. It produced severe stretching, many normal sign changes, and connected motion into neighbouring contact regions. The trial weights were excluded from the portable GLB. A neutral reference with visible limb separation and corrective weights would be needed to qualify full-body deformation. Full-body humanoid rigging, gait, costume mesh separation, cloth physics and broad retargeting remain unqualified.

The garment mask combines front torso UV triangles with a dark-ink filter and exclusion near the segmented hair mesh. Its atlas resolution is 1,024². Rose, Jade and Indigo apply color to the mask and use solid, pinstripe or diamond weave modulation. They preserve geometry and UVs, and the base Original Ink map remains available. The mask targets the existing garment pigment and still follows the reconstruction's silhouette. It does not model a separate costume mesh. The wrist cuff and collar pendant are independent accessory nodes parented to bones. Both can keep their own finish and can be omitted from export.

## Export and reuse

The baseline browser application and immutable originals keep their existing hashes. The [Chrome validation](../09_Verification/characterforge-advanced/studio-qa.json) covers the preserved assembly tools, the expanded costume and pose controls, setup serialization, GLB export, reimport and sampled animation interpolation. The shared asset loader is exercised in an isolated verification scene. No character is installed in Frontier Ground.

Native implementation provided enough evidence for this commission. The experiment did not exchange the asset with an external service. The next useful comparison would require an explicit full-body target and neutral-pose source quality, before comparing any account-based solver.
