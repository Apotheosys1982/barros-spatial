---
name: barros-v1-perceptual
description: "Choose environmental or athlete representations by viewpoint, interaction and cost."
---

# PerceptualForge

Choose environmental or athlete representations by viewpoint, interaction and cost.

## Dependencies

Use the ALPINE representation study, route metadata, matched cameras and a controlled run.

## Demonstrated in ALPINE

The reference combines distant scenery with near-field geometry, terrain shading, snow interaction and pose-specific athlete assets.

## Procedure

1. Classify each element by camera range, expected lateral parallax, foreground occlusion, lighting and collision needs.
2. Inspect ground.glsl, forest.js and snow.js. Test approach, close pass, takeoff, track suspension and landing. Keep route coordinates authoritative.
3. Compare equivalent content under fixed framing and record CPU, GPU where available, memory and failures before making a selection.

## Limits

ALPINE does not establish universal superiority for hybrids, splats or camera-relative rendering.

## Failure to avoid

A distant panorama can disguise a weak foreground. Moving coordinates alone does not remove geometry or draw submissions.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/PerceptualForge/ALPINE/representations.json`
- `04_Engines/CapabilityForge/MF-ALP-011/lab/src/ground.glsl`
- `04_Engines/CapabilityForge/MF-ALP-011/lab/src/forest.js`
- `04_Engines/CapabilityForge/MF-ALP-011/lab/src/snow.js`
