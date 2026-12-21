# ALPINE 1.5.2 · Combined tricks

[Play](https://alpine-supernova.netlify.app/?pad=152) · [Touch capture](proof/live-chain.jpg) · [Rotation checks](proof/overlap.json)

Touch anywhere on the pad to jump. Slide down and then sideways for a spinning backflip. Add Weddle or Indy during flight. A turn, a flip and one grab can all be in progress together. A second turn uses the time left after the current turn, independently of flips or grabs.

## Timing and continuity

- The 120 Hz controller applies lift on the first consumed step. It lets the rider set up for 75 ms after takeoff. Later commands have four intervening steps of anticipation. Moving seven CSS pixels starts a swipe. Direction changes need twelve pixels and a distinct direction. Quick changes on different axes do not block each other.
- Pitch, yaw and hand contact have independent clocks. Each channel accepts one pending action. Duplicate input on the same channel is filtered for 16 ticks for taps and 26 ticks for slides. The engine chooses a duration once per move, based on airtime and remaining room to land. A second request cannot speed up or shorten an active action. A flat jump normally gives a turn 70 ticks and a flip 74 ticks. A large flight can give them 156 and 168 ticks respectively. Very late requests without enough time are dropped.
- The 1.5.1 pad used one shared rotation queue, accelerated moves to fit later inputs and cut short an active grab. Its implementation is retained to decode earlier recordings. New pad commands set bit 10. Prior inputs, ghosts and older paused flights keep their original processing. New recordings require the updated game.
- The current desktop application uses the existing bundle path. The prior app is preserved in local. The 1.5.0 Downloads package remains a historical snapshot. [Standing Netlify authorization](../../../00_MissionControl/Approvals/ALPINE-Netlify-standing.md) applies to operator-requested ALPINE updates.

## Verification

From this revision use node src/sim.mjs, node src/pad-test.mjs, node src/overlap.mjs, node src/crown-test.mjs, node src/envelope.mjs and node src/build.mjs. Run node src/mobile-pad.mjs web and node src/regression.mjs in sequence. The overlap comparison uses the preserved Trick-Pad-151/local/sim.mjs for the legacy tape. Touch harness modes app and live load desktop resources and the production site. Trace comparisons verify timing, not subjective feel. Physical phone latency remains unmeasured.
