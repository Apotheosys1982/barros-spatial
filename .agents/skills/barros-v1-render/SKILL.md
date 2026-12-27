---
name: barros-v1-render
description: "Integrate a WebGL rider, environment and replay into a BARROS game."
---

# RenderForge

Integrate a WebGL rider, environment and replay into a BARROS game.

## Dependencies

Use the locked ALPINE package dependencies, a hardware accelerated browser, RenderForge backend and the registered atlas.

## Demonstrated in ALPINE

The Three.js backend renders the live game, inspection and alternate cameras. The release loads from an offline app and a public static origin.

## Procedure

1. Read renderforge.js and view.js. Keep physics independent from camera matrices and visual effects.
2. Run node tools/check.mjs from the derivative lab. Compare all rider variants and verify a fresh mount after disposal.
3. From the 012 folder run node src/check.mjs app on an installed copy. Test production separately using live mode.

## Limits

The app packages a local script. The web loader fetches a large versioned script. Match the actual loader target before testing.

## Failure to avoid

The badge injected on the first hosted test covered Pause. Check actual pointer input on the live host as well as desktop offline.

## Reference implementation and receipts

Paths start at the BARROS-Spatial repository root.

- `04_Engines/CapabilityForge/MF-ALP-012/lab/src/renderforge.js`
- `04_Engines/CapabilityForge/MF-ALP-012/lab/src/view.js`
- `04_Engines/CapabilityForge/MF-ALP-012/src/boot.js`
- `04_Engines/CapabilityForge/MF-ALP-012/proof/live.json`

## Selective recovery · BS-REPOSITORY-001

Start with `./barros doctor`. Install Python 3.14 and GitHub CLI on the recovery host if missing. Use an authorized private session. The primary source is `04_Engines/RenderForge/Zenith` (613,465,149 logical bytes in this snapshot). Allow extra space for dependencies, compilation, and output. Check [the dependency inventory](/13_Archive/dependencies.json) before installing revision-specific tools.

Use `./barros hydrate --prefix 04_Engines/RenderForge/Zenith --to /path/to/new-workspace` on a separate volume. For the related implementation consult `04_Engines/CapabilityForge/Continuous-Air-154`. Use the complete development profile for builds spanning multiple roots.

Run `node compile.js` as an initial check. Use the Zenith directory for this check. Resolve its lock with npm ci --ignore-scripts in a disposable checkout. Preserve channel hashes. Run ALPINE Node tests only from the built 1.5.4 directory with its archived test dependencies. Source discovery and catalog queries establish availability only. Artist approval, live service access and performance on a new device remain unqualified until checked independently.

Related skills in this pack include cinema, perceptual.

## BRS-ARCH-001 · Spatial implementation inheritance

Recover → Resolve → Consume → Extend → Verify → Propagate.

1. Read the [engine registry](https://github.com/Apotheosys1982/barros-spatial/blob/main/03_Registries/spatial-components.json) and executable sources. Compare older qualified paths, receipts, restrictions, output and cost before selecting a release. Preserve the original and dirty work.
2. Before writing code pin the owner, artifact, version, SHA-256, entry point and baseline. Trace the resolved build graph. Documentation, similar shader code, copied names or installing an unused package do not count. Block a missing pin or unexpected fallback.
3. Keep dimensions, content, assets, interaction and artistic profiles with the consumer. Add missing general behavior at the engine owner. Log and review deliberate exceptions before substitution.
4. Exercise two distinct consumers from one recovered package. Record the loaded version, hashes, independent runtime observations and matched control captures. Match geometry, camera, optics, resolution, lighting, renderer, performance profile and browser. Probe a fresh content change without editing the engine. Reject an altered engine, stale evidence, missing runtime path or lower-quality profile. Compare peak cost independently of quality. Inspect the images.
5. Run the owner and consumer regression suites, including recovery. Propagate verified pins only. Check GitHub and any existing public demo independently. Record pending scenes, target hardware and visual review in BLACKBOX. No private assets or unreviewed sources in public packages. See EIL-133.

## BARROS engineering · Cumulative Architectural Inheritance · EIL-134

For BARROS engineering only, recover → resolve → consume → extend → verify → propagate. At initialization, recovery, upgrade and delivery changes, use the [Ledger reviewer contract](https://github.com/Apotheosys1982/barros-intervention-ledger/blob/v1.4.0/docs/INHERITANCE.md) and eil-architectural-inheritance. Identify the owner, pin source and dependency digests, separate content, and prove the loaded implementation affects results in two independent projects with unseen input and preserved controls. Reject unauthorized replacements, ignored outputs, stale receipts and lost features. Document limitations, propagate verified upgrades and retest each consumer before closing a capability claim. Demo success alone cannot authorize closure. Preserve existing access limits and approval requirements.
For live spatial scenes test actual rooted geometry, wall clearance including alternative representations and wind, activation and removal of optical passes, and matched camera controls before promotion.
