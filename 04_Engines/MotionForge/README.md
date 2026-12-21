# MotionForge v0.1.0

[Animation inventory and offline qualification](Inventory-001/README.md) · [Inspect the retargeted walk](Inventory-001/assets/Walk.html)


[FinishForge and the ALPINE crossing contract](FinishForge/README.md) · [Avalanche Crown qualification](../CapabilityForge/Avalanche-Crown/README.md)

MotionForge adds a fixed-step physical player and four camera modes to WorldShell v0.2.0. Open [the standalone browser artifact](../WorldForge/dist/index.html) in Chrome. It launches in Director, with the qualified Frontier Ground environment and survey fixture. Use **First person** to enter the controller at its ground-relative spawn. Click the scene or **Capture mouse** to lock mouse look to the center circle. Click the scene again or press **Esc** to release it. In Director, use **Capture mouse** to lock the view, or use the normal viewport click to select an object.

| Input | Action |
| --- | --- |
| WASD or arrows | Walk and strafe in First or Third Person, fly in Flight, and pan the camera and orbit target together in Director. |
| Mouse | Click to toggle centered mouse look in First, Third, and Flight. In Director, drag orbits and right-drag pans, or click **Capture mouse** for locked orbit. |
| E | Inspect the object under the center circle. |
| Shift | Sprint or boost flight. |
| Space / Control | Jump / crouch on the ground. Ascend / descend in flight. |
| V / F | Cycle First, Third, Flight and Director / toggle flight and return to the prior mode. |
| Tab / Shift+Tab | Toggle diagnostics while focus is on the scene or pointer lock is active / move focus out of the scene. |
| Esc / R | Release mouse and held input / reset the player and current view. |
| Scroll and camera menu | Director zoom, named views and a quick save slot. |

Motion settings expose head-bob intensity, reduced motion, effects off, FOV, flight speed and optional footsteps. Audio defaults to muted. Browser-generated footsteps start after deliberate unmute and track covered ground distance. Gamepad support and mobile virtual sticks are future integration work. The canvas retains visible focus for keyboard users.

## Integration and implementation

The [controller manifest](controller.json) supplies defaults for capsule shape, movement, camera, gravity, slope limits, gait stride, collisions and keys. An environment may supply a partial `motion` section in its WorldShell scene configuration. It merges with the manifest and is checked before the current scene is replaced. Runtime `worldShell.motion.tune(...)` adjusts live camera and flight preferences. Developer work uses the existing WorldForge manifest and its lockfile. The HTML ships with all resources embedded.

| Source | Responsibility |
| --- | --- |
| `settings.js` | Validate controller, view and input overrides. |
| `input.js` | Key mappings, edge-triggered jump, scoped input, pointer lock, drag and focus-state release. |
| `player.js` | 120 Hz fixed-step simulation, horizontal acceleration, gravity, capsule posture, slope grounding, capped snap and boundary recovery. |
| `collision.js` | Spatial indexing, upright capsule contacts against named static boxes and vertical cylinders, vertical supports/ceilings, and the conservative camera ray sweep. |
| `effects.js` | Camera-only gait bob, sway, roll, crouch eye interpolation, landing impulse and sprint FOV. |
| `footsteps.js` | Optional synthesized noise bursts with gait-dependent tone, gain and duration. |
| [WorldForge camera adapter](../WorldForge/src/navigation.js) | Four Three.js modes, third-person boom/follow, accelerated free camera, existing OrbitControls and named Director viewpoints. |

The grounded body is shared by First and Third. Walking and strafing update its heading from actual velocity. Mouse aim can move the trailing view while the player stands still. Free flight moves its own camera and leaves the physical body in the world. Switching to a body-following view blends from the current camera, so returning from flight does not reposition the player. Explicit presets and reset are intentional camera moves. Director viewport bookmarks persist where the browser allows file-origin storage and otherwise remain in the session. Crouch changes the actual capsule height and checks clearance before standing, including when a crouch input is released under a ceiling.

Terrain uses the existing exact height sampler. Frontier Ground registers the survey deck, conservative axis-aligned footing bounds, and simple trunks and rocks from the visible population. Grass, foliage canopies and most decorative GLB surfaces are not solid unless a consumer registers an explicit collider. Use `worldShell.motion.registerSolid({id, type:"box", min:[x,y,z], max:[x,y,z]})` or a `cylinder` with `x,z,radius,bottom,top`. Move or replace a collider by registering the same ID and remove it via `removeSolid(id)`. Collision uses upright capsule resolution and fixed-step contacts for static authored volumes. Full triangle-mesh sweeps, dynamic-body physics, continuous collision against arbitrarily thin geometry, and storage compatibility across other browsers are outside qualification. The camera obstruction sweep conservatively encloses cylinders with AABBs.

## Verification and recovery

Run `node ../MotionForge/verify-physics.mjs` and `node tools/motion-qa.mjs OUTPUT_DIRECTORY` from WorldForge. The latter records actual canvas frames as WebM and a parallel motion trace. Run `node tools/motion-benchmark.mjs BASELINE_HTML OUTPUT_DIRECTORY` for three serial 60-second samples. Use the executable from `worldshell-v0.1.0-rc.1` for the baseline input. Resource samples use direct macOS diagnostics and RSS from Chrome-owned PIDs. RSS across processes may double-count shared pages and is not GPU memory.

See [commissioning evidence](../../12_BlackBox/TS-MF-001-SITREP.md) and the [character attachment contract](../../08_EngineeringKnowledge/motionforge-character-contract.md). Roll back to the prior WorldShell tag or open the original verified release HTML. The WorldShell-only harness is paired with its tagged v0.1.0 input and lock, and the updated bundle uses the MotionForge harness.
