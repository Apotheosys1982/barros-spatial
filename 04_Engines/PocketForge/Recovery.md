# CP-00 • Architecture and integration
The lab resume record still refers to FG-FIDELITY-004. The later scope pointer led to the isolated FG-PERF-002 branch. This order starts separately under PF-PIXELDIORAMA-001. No release-state transition. See evidence/preservation.sha and prior.txt.

|Class|Inspected source relative to 04_Engines|Decision|
|---|---|---|
|VerifiedReusable|Frontier-Performance/src/simulation-forge.js|Activity clock, tier hysteresis and Leases are independent of Three. Local snapshot for characters and scene ownership.|
|VerifiedReusable|RenderForge/V2/core/ir.js and WorldForge/package-lock.json|Hash and file primitives, esbuild, Three r187 and Playwright. Preserve Y up, metres, south +Z.|
|ExistingButRequiresAdaptation|RenderForge/V2/core/kit.js, probes.js, ir.js, V2/README.md|The IR compiler enforces a residence kit, material order and renderer pair. Reuse the neutral geometry convention and color pipeline. Supply a new tile schema, direct lights, ambient sky fill and character shadows.|
|ExistingButRequiresAdaptation|LightForge/fragment and runtime.js|Raw WebGL material IDs, reflected color and stylized lighting. Adapt stable seeded surface variation and warm/cool separation. Its linear sampling and room reflection pass are unsuitable for sprites.|
|ExistingButRequiresAdaptation|MotionForge/player.js, collision.js, input.js|Reapply fixed movement and spatial boundary principles with screen-relative controls and tile navigation instead of mouse capture.|
|ExistingButRequiresAdaptation|GameAudioForge/GameAudioManager.js|Distance, spatial mixing and explicit shutdown patterns. House and pool dependencies preclude directly embedding the manager.|
|ExistingButRequiresAdaptation|Frontier-Performance/src/habitat-layout.js, habitat-forge.js|Reuse the model of separate footprints, editable layouts and export. Home catalog semantics are specific to housing.|
|VerifiedReusable|Frontier-Performance/tools/matched.mjs, ../../BARROS-Spatial/09_Verification/scope.py|Adapt matched Chrome methodology and retain digest review.|
|ExistingButUnqualified|SimulationForge/ directory, separate arcade art profile, physical phone, host transfer|Actual clocks live under Frontier-Performance. No evidence for plug-and-play transfer of the other features.|
|NewImplementationRequired|PocketForge|Pixel reconstruction, screen-facing actor, independent shadows, lens and effects, schema compiler, standalone host, quest, editor and validation.|
|ExplicitlyDeferred|Griffon Covenant, ArcadePlatformer, ClassicPixel, PURRBOY, PURRCORE Pocket|No implementation or host edits.|

Reference inspected at https://github.com/Leemonztuff/SoulDolls-Lumina and https://soul-dolls-lumina.vercel.app/game.html?level=emberfall . README license status still says none selected at review. Study only. See Blueprint.txt for the reference settings and separate budgets. No external assets.
