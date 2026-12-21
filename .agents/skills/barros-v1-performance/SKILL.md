---
name: barros-v1-performance
description: "Separate game performance from reconstruction cost and offline video timing."
---

# PerformanceQualification

Separate game performance from reconstruction cost and offline video timing.

## Dependencies

Use the target hardware, a versioned build, fixed run, power and thermal notes, browser frame timestamps and process memory evidence.

## Demonstrated in ALPINE

ALPINE has short interactive checks, repeatable replay, sampled load time and Blender resource logs. The 60 FPS sustained performance objective remains open.

## Procedure

1. Record hardware, browser, display size, power source, warm-up and thermal observations. Disable hidden tabs and avoid simultaneous exports.
2. Use the same route, rider, effects and ghost configuration for a 15-minute active run. Record average FPS, median, p95 and p99 frame time, pause exclusions, peak memory and repeated disposal.
3. Separate download bytes, resident resources, build cost, input event timing and frame submission. Publish raw evidence and distinguish observations from unknowns.

## Limits

Browser submission is not display latency. Emulated phone layout cannot qualify physical mobile hardware.

## Failure to avoid

A brief 60 FPS sample cannot qualify sustained performance. Do not treat encoded frame counts or a whole-system swap snapshot as a benchmark.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-011/src/qa.mjs`
- `04_Engines/CapabilityForge/MF-ALP-011/proof/qa.json`
- `04_Engines/CapabilityForge/MF-ALP-011/proof/blender.log`
- `04_Engines/CapabilityForge/MF-ALP-012/proof/live.json`
- `04_Engines/CapabilityForge/MF-ALP-012/proof/touch.json`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `09_Verification` (487,553,423 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 09_Verification --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/MF-ALP-013/Performance.md`. Use the complete development profile for builds spanning multiple roots.

Run `node src/regression.mjs` as an initial check. Separate browser emulation and sustained device measurements. Record thermal state, swap and duration before claiming a frame rate. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include render, archive.
