# ALPINE 1.5.1 · Trick pad

[Mobile game](https://alpine-supernova.netlify.app/?pad=151) · [Offline](web/index.html) · [Production touch evidence](proof/live-touch.json)

A grounded press anywhere starts a jump on the first 120 Hz step that consumes it. You can keep your thumb down. A slide of four CSS pixels triggers the first trick. Changes of direction take six pixels to limit jitter. Lifting and tapping any label fires it directly in the air. The center becomes a front flip. The lower corners share the backflip. Each contact is captured separately so steering, tuck and the trick pad can coexist.

Rotations play in order. Grabs can overlap them. The queue uses remaining airtime and never extends it to earn points. A new rotation needs at least 30 ticks (250 ms) and a grab needs 14 ticks (117 ms). The remaining queue is cleared on landing. On a ramp the initial hop carries into the launch arc at the lip. The timed gold press retains the boost. Very late flat hops compress to fit the finish approach. Keyboard, older tapes and unattended expert commands keep their original launch behavior.

## Reproduction

The source inherits Avalanche Crown 1.5.0. Preserve the existing node_modules link and relative engine paths. In this folder run node src/sim.mjs, node src/pad-test.mjs, node src/crown-test.mjs, node src/envelope.mjs and node src/build.mjs. Run node src/mobile-pad.mjs web and node src/regression.mjs in sequence. The mobile harness uses Chrome touch emulation. The app and live arguments target the desktop resources and public URL. The simulation records a single pointer command per tick above the existing six input bits. The new reader accepts old films. A 1.5.0 reader cannot read the extended commands. Queue state is stored in scalar fields so rewinding cannot mutate historical frames.

The older implementation sent jump for all touches, discarded repeated gestures of the same type in a frame and ignored many requests late in a flight. The tests check visible rider height, activated tricks, landing credit, stick steering with a separate touch, and both riders’ replay trajectories. Command-to-render submission measurements exclude device touch sampling, scanout and display latency. No physical Safari or sustained benchmark claim for this patch.

The previous desktop bundle is preserved under local. The earlier Downloads review package remains the 1.5.0 snapshot. Consult [standing production authorization](../../../00_MissionControl/Approvals/ALPINE-Netlify-standing.md) before future operator-requested ALPINE revisions.
