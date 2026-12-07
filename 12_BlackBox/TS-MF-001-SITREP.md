# TERMINUS Spatial · MotionForge SITREP

TS-MF-001 · MotionForge v0.1.0 · WorldShell v0.2.0 · ComputeNode-001

**Engineering disposition** — Passed for a private local candidate tagged `motionforge-v0.1.0-rc.1`. The versioned archive's SOURCE.json and package receipt carry its exact Git commit. Mission Control retains experiential and visual acceptance. The prior WorldShell candidate at `105e8728be68bd2bc28e8ef02e870cf263f14bac` was verified and retained. TS-AF-001 remains draft and the work-order file was preserved byte-for-byte.

## Run and inspect

[Open the standalone HTML in Chrome](../04_Engines/WorldForge/dist/index.html). Choose **First person**, then **Capture mouse** for FPS-style look or drag across the scene. **Esc** releases input. **V** cycles the four modes. **F** toggles flight, **R** resets the current view, and **Tab** toggles diagnostics while the canvas is focused. Open Motion settings for bob, FOV, reduced motion, flight speed and optional footsteps.

| Deliverable | Location |
| --- | --- |
| Compiled browser artifact and editable integration | [WorldForge](../04_Engines/WorldForge/) |
| Controller source, input, collision, camera effects, footsteps and manifest | [MotionForge](../04_Engines/MotionForge/) · [Controller defaults](../04_Engines/MotionForge/controller.json) |
| Numeric replay and collision | [Physics results](../09_Verification/motionforge/physics-final.json) |
| Browser verification and WorldShell regression | [MotionForge QA](../09_Verification/motionforge/final/browser-qa.json) · [WorldShell regression](../09_Verification/motionforge/worldshell-regression.json) |
| Actual rendered motion | [WebM](../09_Verification/motionforge/final/motionforge-worldshell.webm) · [Pose and gait trace](../09_Verification/motionforge/final/motion-trace.json) · [Decoded stream](../09_Verification/motionforge/final/clip-probe.json) · [Sampled clip frames](../09_Verification/motionforge/final/motion-contact-sheet.png) |
| Mode previews | [First](../09_Verification/motionforge/final/first-person.png) · [Third](../09_Verification/motionforge/final/third-person.png) · [Flight](../09_Verification/motionforge/final/flight.png) · [Director](../09_Verification/motionforge/final/director.png) |
| Before/after performance | [Sustained measurement](../09_Verification/motionforge/benchmark/performance.json) |
| Technical limits and operating contract | [Runtime guide](../04_Engines/MotionForge/README.md) · [Downstream character attachment](../08_EngineeringKnowledge/motionforge-character-contract.md) |
| Commissioning records | [Verification receipt](../09_Verification/receipts/motionforge-qualification.json) · [Registry](../03_Registries/capabilities.json) · [Checkpoint](state.json) · [BlackBox history](events.jsonl) |
| Private package | [Release directory](../10_Releases/). The ZIP includes SOURCE.json and SHA256SUMS. |

## What was verified

- The physical capsule runs at 120 Hz. Identical input segments yielded identical tick counts, position and footstep counts across 30, 60, 144 Hz and mixed 6–43 ms delivery. The analytical jump measured 0.873 m at the apex. Wall contact retained the 0.30 m radius, the station-type cylinder could be stepped onto, and a low ceiling blocked standing from crouch. Numerical checks also covered a traversable slope, blocking uphill motion on a steep surface, recovering non-finite state and bounds.
- Offline Chrome used ANGLE/Metal on the Apple A18 Pro. The browser test used real key and mouse input to observe braking, sprint FOV, jump/landing, crouch, orientation changes, pointer lock and Escape. The blur-event handler was exercised while W was held. Reduced camera motion and effects-off left physical displacement and footstep events intact. The unmuted graph played user-activated footstep samples at the selected volume.
- The player capsule stopped against a named box and resumed crossing when the box was removed. The Third Person boom retracted behind the test wall, and turning the view retained body heading while idle. Flight changed camera altitude and returned to the prior mode with the preserved physical body. Director saved and recalled a pose and retained asset selection.
- Playwright Core drove the installed Chrome reference runtime because no Browser skill was available. The footage was recorded directly from the WebGL canvas, with camera and gait telemetry sampled alongside it. The Third Person capsule is a diagnostic proxy. Character geometry and experiential sign-off remain outside this technical verification.

## Sustained measurements

| Serial 1440 × 900 Balanced run | Duration | Mean FPS | p95 | Draw calls | Triangles | Main-thread script time | Max sampled Chrome RSS sum |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WorldShell v0.1.0 Director | 60.01 s | 60.00 | 16.80 ms | 24 | 110,212 | 3.141 s | 748.9 MiB |
| MotionForge Director | 60.01 s | 60.00 | 16.70 ms | 24 | 110,212 | 3.281 s | 762.7 MiB |
| MotionForge moving and jumping | 60.01 s | 60.00 | 16.70 ms | 24 | 110,212 | 3.427 s | 769.2 MiB |

Both Director runs used the same camera and rendering workload. The active run drove a keyboard circuit and recorded 212 footsteps. Average FPS remained at the observed browser cadence. CDP script time reflects the main thread over each whole run, and the small measured difference includes run-order variation.

Across 24 resource samples, reported swap used was 1,089.62–1,089.62 MiB, system-wide free percent was 56–61%, and kernel memory pressure samples were 1. RSS sums may double-count shared pages. These observations do not measure GPU memory.

## Decisions and limits

The player body and the view share a coordinate convention, but camera effects only offset the eye transform. Frontier Ground's collision uses the triangle terrain height sampler and registered static capsule contacts against box/cylinder proxies. Foliage and other decor remain traversable where a solid has not been authored. Arbitrary mesh collision, dynamic physics and character animation are not UAT coverage. Director uses the existing inspection controls. Gamepads, virtual joysticks, other browsers and physical mobile hardware are unverified. Flight is intentionally independent of the player collision world. Gait tuning and final visual/experiential approval remain with Mission Control.

The initial numeric and browser passes were preserved. Controller overrides were then validated before scene replacement, and a negative test confirmed that a zero simulation rate does not replace the live world. The final artifact, receipts and recordings are tied by hash. No new package dependency was added.

## Resumption and next authorized action

Start a new Codex session from the lab root and enter `@@Spatial;Activate`, `@@MotionForge;Activate`, or run `python3 lab.py resume` for the machine-readable handoff. Keep the pending Mission Control acceptance and TS-AF-001 package gates. Subsequent character work can attach a rig at the foot-origin root and consume the documented gait and grounding events under its own work order.
