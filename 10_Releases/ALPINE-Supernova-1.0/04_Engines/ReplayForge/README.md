# ReplayForge 0.1 • command recording

The recording adapter separates simulation commands from display time. ALPINE uses this module twice. Ghost racing samples one competing state at the live tick. Cinema examines the player and optionally the opponent at any recorded tick. A separate two-axis lift fixture uses a different state, 24 Hz clock, input vocabulary and an analytic position oracle.

## Contract

Use append(rows, tick, ...fields) at each **applied** simulation step, beginning at 1. Pass the complete command each time. Unchanged fields collapse into a single held row. Supply a constant field count with scalar, JSON-safe data. Include settings that change the simulation. Save engine version, initial state or initializer arguments, rate and final tick alongside the rows.

Call timeline with initial, step, inputs, hz and ticks. Step receives a mutable flat state, the current held row and an optional event sink. It must be deterministic without shared mutable state. The first traversal collects immutable-by-convention event records and checkpoints once per second. Further seeks never dispatch live rewards, sound or persistence. at(tick) returns a shallow copy of an integer-tick state. Bound is 36,000 ticks per track. State at zero precedes the first command. A forward seek can pass a sample callback to consume every intermediate step. For history-dependent effects on a backward seek, reset the effects, visit tick zero, then replay forward with that callback.

Use the caller's validation before loading any external file. The ALPINE adapter accepts version 2 course, mode, ticks, run identifier and inputs. Each row contains tick, steering, flags (tuck 1, brake 2, jump 4, assistance 8), spin, grab and surface. The last-run envelope stores lap and optional opponent. Changing dynamics, route or inputs requires versioning the adapter and testing old recordings before migration. Rendering choices are independent of the track. Exact frames, appearance settings, audio samples and the browser profile are outside this format.

## Verification

From CapabilityForge/MF-ALP-007/lab run node tools/independent.mjs, node tools/conformance.mjs, node tools/ghost.mjs and node tools/playback.mjs. The fixtures check random access, unchanged input compression, scoring isolation, reload, file round trip and live pause. Cross-engine floating-point reproducibility and network opponents remain unqualified.
