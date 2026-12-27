# Spatial component registry and release controls

The [registry](03_Registries/spatial-components.json) describes byte-pinned releases separately from historical capability entries. Historical scope, source counts and duplicate signals are discovery aids. They confer no deployment authority. Preserve the archive at spatial-2026-12-20 unchanged. Overlay later releases in separate checkouts.

## Resolve and recover

Read the named component's contract, approval scope and LINEAGE.json. Retrieve its release file from the registry URL. With Python 3 run `python3 inheritance.py cache RenderForge downloaded.tgz /path/to/private-cache`. The returned path is named by verified digest. A corrupt cached file stops use. Keep the verified file and independent source. Extract a working copy once per digest. Avoid copying the full laboratory, binary vendors and artwork into consumer trees. The engine's transport runner caches native compilation by source, flags, architecture and compiler and discards only its isolated scratch job.

## Release evidence

The Mission Control transition into released calls inheritance.verify after the existing approval checks. This is stricter than recording an asset or testing one build. Apply it before any manual release as well. It does not control GitHub administrators or external repositories.

Run `python3 inheritance.py verify 00_MissionControl/WorkOrders/ORDER.json` against an independent workspace. Use root-relative real files only. Put a receipt at `09_Verification/receipts/ORDER.inheritance.json` with order, revision and engines. Key each engine by its registry name. Include artifact (file), required (source paths) and consumers (array). Each consumer gives consumer, approvedProfile, build, resolution and observation. See the [fixture generator](09_Verification/inheritance_fixture.py) for syntax only. Do not copy fixture pins to a real registry.

The resolution JSON binds the package and build SHA-256 values and maps inputs to source digests. Extract these from actual compiler inputs. The independent observation binds the same values to order, revision, consumer, version, profile, executed and comparisons. Each comparison has separate reference and result files, acceptedHash and identical before and after settings. Use identical camera, profile, material inputs, browser and resolution. Use deterministic traces for nonvisual cases. A changed output requires review and a new approved baseline. Check performance separately. Capture a second independent build. Do not sign off a release on the basis of this file check alone. Reviewers own criteria, approved evidence and freshness. Same-revision replay or someone controlling every file cannot be detected by hashes alone.

The first registry exposes four bounded package owners. A historical-only owner cannot use the package gate until its package and interface are qualified. Initiate that work at the owner first. Version changes do not update old consumers implicitly.

## Regression checks

Run `python3 -B 09_Verification/inheritance_fixture.py`. It tests a successful fixture and eight controlled failures. For the legacy suite run `python3 -B 09_Verification/acceptance.py /tmp/spatial-receipt.json` after restoring historical dependencies following QUICKSTART. In addition to the source checkout, the December run needed 10_Releases/FG-RES-003/before.html, 09_Verification/art-gate-tests.log and 04_Engines/RenderForge/Zenith/evidence/scope-tests.log. Match those files against the order and archive manifest. Do not suppress missing evidence or write over a sealed archive.
## BRS-ARCH-001 · Spatial implementation inheritance

Recover → Resolve → Consume → Extend → Verify → Propagate.

1. Read the [engine registry](https://github.com/Apotheosys1982/barros-spatial/blob/main/03_Registries/spatial-components.json) and executable sources. Compare older qualified paths, receipts, restrictions, output and cost before selecting a release. Preserve the original and dirty work.
2. Before writing code pin the owner, artifact, version, SHA-256, entry point and baseline. Trace the resolved build graph. Documentation, similar shader code, copied names or installing an unused package do not count. Block a missing pin or unexpected fallback.
3. Keep dimensions, content, assets, interaction and artistic profiles with the consumer. Add missing general behavior at the engine owner. Log and review deliberate exceptions before substitution.
4. Exercise two distinct consumers from one recovered package. Record the loaded version, hashes, independent runtime observations and matched control captures. Match geometry, camera, optics, resolution, lighting, renderer, performance profile and browser. Probe a fresh content change without editing the engine. Reject an altered engine, stale evidence, missing runtime path or lower-quality profile. Compare peak cost independently of quality. Inspect the images.
5. Run the owner and consumer regression suites, including recovery. Propagate verified pins only. Check GitHub and any existing public demo independently. Record pending scenes, target hardware and visual review in BLACKBOX. No private assets or unreviewed sources in public packages. See EIL-133.

### Check actual release contents

Download each bounded-evaluation tarball from its registry URL into a single folder. Run `python3 -B 09_Verification/packages.py /path/to/downloads`. The verifier reads each package without extracting it, validates its digest, package identity, complete source paths, content hashes and runtime dependencies, exercises the cache, and corrupts only a temporary copy to confirm rejection. This preflight is separate from consumer execution.

## Architectural properties · BRS-VIS-002

Start with the existing Solace Arroyo Photo compiler, material conversion, entry point, controls, compression, lighting and delivery process. Resolve the published engine lock and recover the exact historical consumer before changing the shared implementation. Keep property dimensions, furnishing, route, sources, light fields and spatial constraints in their owner profile. Never fork a player to avoid a binding problem. Recover the shared template through the Spatial Agent Kit. Compare results visually across baseline, candidate and an unrelated third scene. Require three documented refinement rounds and independent operator judgment. Build reproducibility, feature execution and photographic acceptance are separate. This review branch grants no permission to deploy.
