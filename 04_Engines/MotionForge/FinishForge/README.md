# FinishForge · MotionForge 1.0

A finish has two clocks. The race controller commits the competitive state at a plane crossing. A presentation controller advances travel, rider compression, weight transfer, camera and snow while the time, gate count, penalties, style and input recording stay fixed.

## Interface

- Supply a completed flat state to `coast(line, seconds)`. Distances are metres, angles are radians and elapsed time starts at crossing. The upstream speed is metres per second. The function returns a fresh presentation state with an unmodified race tick and an advancing `visualTick`. Incomplete states pass through.
- `follow(track, tick, sample)` uses ReplayForge's integer 120 Hz tape. Each participant crosses at its own tick. The same query can refer to a still-racing rival and a player already carving. A previously completed rider does not restart at the next camera cut.
- Only the live run owner writes records. Samples and seeks must be free of competitive side effects. On skip, seek the presentation clock to the end and retire older particle samples. A hidden finish overlay does not make a replay a live race.
- The coast is an analytic speed integral. At the 48 m/s speed cap, travel is 83.76 m, so reserve at least 90 m beyond the line plus camera clearance. Camera yaw follows the rider in a side arc. The deck turns across the route after the lens reaches the downhill side. The outer edge of the route chooses the safe carve direction.
- The shared `wall` value controls only emission, audio and a small camera impulse. The world-space particle buffer originates on the rotated deck edge and uses the terrain elevation at the sample. Advance snow age on the presentation clock. No screen-wide flash is needed.
- Runout time is 4.8 seconds. Reduced motion holds the chase camera and shortens live playback. Idle movement continues from the settled pose.

## Integration and limits

ALPINE uses this controller in live races and the cinematic replay director. See [live](../../CapabilityForge/Avalanche-Crown/lab/src/main.js), [replay](../../CapabilityForge/Avalanche-Crown/lab/src/cinema.js), [camera](../../CapabilityForge/Avalanche-Crown/lab/src/lenses.js) and [emission](../../CapabilityForge/Avalanche-Crown/lab/src/snow.js). The example needs a finite, positive-speed crossing on snow. The finish envelope uses ALPINE's axes and a presentation curve for lateral displacement. Another sport needs its own units, rest posture, braking envelope and clearance test. No cross-sport qualification is implied.

The 1.4.0 renderer stops at tape length. Porting just the camera or result dialog will strand it on that frame. Extend the playback horizon independently, protect the original tick, and let the HUD restore itself on exit. A collider lookup must use the spacing at the board, including when distant columns are widened. Re-run the full gate, replay, stop, slow-motion, mobile framing and resource tests after any changes to these contracts.
