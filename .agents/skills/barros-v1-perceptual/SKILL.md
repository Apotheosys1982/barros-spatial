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

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/PerceptualForge` (188,617,363 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/PerceptualForge --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MF-ALP-004`. Use the complete development profile for builds spanning multiple roots.

Run `python3 -B lab.py resume` as an initial check. Isolate near-field contact from background quality. Compare camera-matched frames and record time on target hardware. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include render, performance.

## BARROS engineering · Cumulative Architectural Inheritance · EIL-134

For BARROS engineering only, recover → resolve → consume → extend → verify → propagate. At initialization, recovery, upgrade and delivery changes, use the [Ledger reviewer contract](https://github.com/Apotheosys1982/barros-intervention-ledger/blob/v1.4.0/docs/INHERITANCE.md) and eil-architectural-inheritance. Identify the owner, pin source and dependency digests, separate content, and prove the loaded implementation affects results in two independent projects with unseen input and preserved controls. Reject unauthorized replacements, ignored outputs, stale receipts and lost features. Document limitations, propagate verified upgrades and retest each consumer before closing a capability claim. Demo success alone cannot authorize closure. Preserve existing access limits and approval requirements.
For live spatial scenes test actual rooted geometry, wall clearance including alternative representations and wind, activation and removal of optical passes, and matched camera controls before promotion.
