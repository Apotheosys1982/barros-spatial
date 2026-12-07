# BARROS BLACKBOX · MotionForge RC.2 consolidation

**Instrument** TS-MF-001-RQ-001 revision 1.0.0

**Node** ComputeNode-001 · TERMINUS Spatial

**Disposition** Technical qualification passed for the private candidate `motionforge-v0.1.0-rc.2`

RC.2 captures the existing centered-reticle input revision in MotionForge v0.1.0 / WorldShell v0.2.0. The executable is 909,291 bytes and its SHA-256 is `f1a25f814705af26ec63ed35dd3566abbbaba53d12c583898d0e8f3fb0ded7c5`. This is the executable the earlier targeted QA tested and the executable qualified here. Consolidation added durable evidence, test coverage, and release records. The runtime bytes are unchanged from the previously played revision.

The RC.1 tag points to `33952e6986f5b511b2848d12cd16b292cca4e738` and remains a rollback point. The WorldShell and laboratory initialization candidates are retained. The RC.2 archive's SOURCE.json and package verification receipt record the exact RC.2 commit.

## Evidence preservation and verification

- Recovered the original browser receipt, four viewport screenshots, controller trace and WebM from the earlier temporary QA directory. Compared the original and copied SHA-256 values for all seven files. The original browser receipt identifies the exact RC.2 HTML by hash. Association with today's source is established by byte-identical rebuild. The original run supplied no independent source snapshot.
- Fingerprinted editable runtime sources, scene data, fixtures, bundler inputs and the dependency lock. Also fingerprinted the physics, browser, and benchmark scripts used for this release. The new recording decodes to 233 VP8 frames at 1440 × 900. Fresh results are stored separately from the historical copy. The traced source-set SHA-256 is `8aeca1b71ce7aa6ae449e0dc13e02d1482849b53c671dda71c0c8dcf8931bf4b`.
- Re-ran the numerical fixed-step suite and browser integration against the exact RC.2 HTML. Center reticle measured 0 px of offset on both axes. Actual pointer lock, click and Escape release, button-free mouse look, and movement with all four WASD keys in each mode passed. A locked **E** interaction selected `SurveyCore` by a center raycast.
- The offline Chrome run re-exercised grounding, jump and crouch, reduced-motion controls, directional motion, collision, third-person boom retraction, flight transitions and Director. WorldShell regression also covered selection and inspection, local GLB file loading and replacement, restoration, and viewport resize. The existing Chrome binary was driven by Playwright Core. The Browser skill was unavailable for the automated tests.
- The private ZIP was checked against its SHA-256 and internal manifest. A fresh extraction was used to rebuild the same standalone HTML with `npm ci --offline` against the existing project package cache, then exercise the offline Chrome tests again. The release receipt accompanies the ZIP. This consolidation's local qualification has 27 evidence checks.

## Fresh sustained measurements

| Chrome 1440 × 900 Balanced run | Duration | Mean FPS | p95 frame interval | Max sampled Chrome RSS sum |
| --- | ---: | ---: | ---: | ---: |
| WorldShell v0.1.0 reference | 60.01 s | 60.00 | 16.70 ms | 767.6 MiB |
| MotionForge RC.2 Director | 60.01 s | 60.00 | 16.70 ms | 782.7 MiB |
| MotionForge RC.2 moving and jumping | 60.01 s | 60.00 | 16.70 ms | 785.1 MiB |

Fresh runs executed from 2026-12-07T10:11:02.810Z through 2026-12-07T10:14:12.594Z. All three runs reported 24 draw calls and 110,212 triangles. The RC.2 moving circuit logged 213 steps.

Across 24 system samples, swap used ranged from 836.62–924.62 MiB. System-wide free memory was 37–47%, and sampled kernel pressure levels were 1, 2.

These observations used the same 1440 × 900 Balanced render workload on Chrome WebGL2 with ANGLE/Metal on the Apple A18 Pro. Measurements show scheduled browser frames for this workload. Summed Chrome RSS may count shared pages more than once and does not measure GPU memory. Other browsers, mobile hardware, character rigs, dynamic physics, and peak rendering throughput remain outside qualification.

## Authority and resumption

Mission Control experiential acceptance is pending. The [separate operator decision record](../00_MissionControl/Decisions/TS-MF-001-RQ-001-experiential.json) carries the exact candidate HTML hash and an empty decision field. Scope authorizes local engineering and private staging. The work order carries no public release authorization. TS-AF-001 remains Draft. No asset production or model acquisition was performed.

From the lab root, use `@@Spatial;Activate`, `@@MotionForge;Activate` or `python3 lab.py resume`. Confirm the candidate digest before recording experiential acceptance. Use RC.1 if rollback is required.

| Artifact | Path |
| --- | --- |
| Browser runtime | [Standalone HTML](../04_Engines/WorldForge/dist/index.html) |
| Work order and qualification | [TS-MF-001-RQ-001](../00_MissionControl/WorkOrders/TS-MF-001-RQ-001.json) · [Formal RC.2 receipt](../09_Verification/receipts/motionforge-rc2-qualification.json) |
| Source and historical capture provenance | [Source binding](../09_Verification/motionforge/rc2/source-binding.json) · [Acquisition manifest](../09_Verification/motionforge/rc2/recovered/acquisition.json) · [Recovered WebM](../09_Verification/motionforge/rc2/recovered/motionforge-worldshell.webm) |
| Fresh Chrome evidence | [Browser receipt](../09_Verification/motionforge/rc2/qualification/browser-qa.json) · [Regression](../09_Verification/motionforge/rc2/worldshell-regression.json) · [New WebM](../09_Verification/motionforge/rc2/qualification/motionforge-worldshell.webm) |
| Performance | [Three new sustained runs](../09_Verification/motionforge/rc2/benchmark/performance.json) |
| Private package and handoff | [Release directory](../10_Releases/) · [Checkpoint](state.json) · [BlackBox](events.jsonl) |
