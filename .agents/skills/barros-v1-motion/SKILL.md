---
name: barros-v1-motion
description: "Connect stance-relative grips, balance and interruptible athletic movement."
---

# MotionForge

Connect stance-relative grips, balance and interruptible athletic movement.

## Dependencies

Use authoritative input, terrain and contact state, equipment coordinates, handedness and motion constraints.

## Demonstrated in ALPINE

Stance-relative contact targets and the independent cargo-lift replay fixture were verified in 007. In ALPINE the articulated and example-based presentations remain separate.

## Procedure

1. Resolve leading and trailing hands from stance. For a Weddle use the leading hand on the toeside edge between bindings. For Indy use the trailing hand.
2. Keep the board, boots and athlete under the same global rotation. Drive compression, extension, air and release from state. Verify the free palm faces down.
3. Test early release, both spin directions, interrupted turns and landings. Compare joints and clothing from behind and in orbit.

## Limits

Mirrored target math is narrower evidence than a fully animated alternate stance.

## Failure to avoid

A solver can reach the correct hand point while pinching a sleeve. Review the entire body and the glove-to-cuff transition.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/MotionForge/attachments.mjs`
- `04_Engines/MotionForge/two-bone.mjs`
- `04_Engines/CapabilityForge/MF-ALP-007/lab/proof/reuse.json`
- `04_Engines/CapabilityForge/MF-ALP-011/lab/src/cuff.js`

## MF-ALP-013 · Multiple athletes, inverse kinematics and replay

Use 04_Engines/CapabilityForge/MF-ALP-013 as the working example. Read Consistency.md before extending another athlete. Verify the approved references and freeze neutral dimensions before authoring motion. Reuse control targets and the two-bone solver. Keep each athlete's surfaces and materials independent.

1. Measure projected outsole bounds at stance yaw and deck sidecut. Offset the anatomical ankle relative to the centered footprint. Seat the highback around the compressed cuff. Check top, heel and toe renders before moving on.
2. Weld duplicate positions before weight diffusion, retain per-corner UVs and bind rigid gear. Clone skeletons before preview animation touches the bind matrices. Run node src/fit-test.mjs against both skinned exports, then review actual transitions.
3. Apply flips and spins to a shared rider and board parent. Keep camera direction independent. Simulate secondary motion at the gameplay rate and copy its state for each checkpoint. Limit claims about grasp quality to what close inspection supports.
4. Preserve course rules, athlete identity, pace, start lane and controls in tapes. Reserve version 2 for the classic course. Run node src/sim.mjs, node src/rules.mjs and node src/tracks-check.mjs. Check both selection orders and inputs on touch as well as keyboard.
5. Use proof/boot-lock.json, proof/simulation.json and proof/browser.json as the verification pattern. See Performance.md for test scope. Results apply to these riders only.

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/MotionForge` (234,483,590 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/MotionForge --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/Continuous-Air-154`. Use the complete development profile for builds spanning multiple roots.

Run `node src/continuity.mjs` as an initial check. Trace signed yaw to touchdown, test the carried hop and compare revision 9 tapes. Preserve fixed joint lengths. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include cinema, atlas.
