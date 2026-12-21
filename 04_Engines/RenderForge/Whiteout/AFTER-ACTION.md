# WHITEOUT • RF-GAME-014 after-action report
[Play the deployed edition](https://barros-whiteout.netlify.app/) • [Build and controls](README.md) • [Receipt](BLACKBOX.json)

## Result
A complete compact single-player mission runs from a 4,061,622-byte HTML file. The five web files total 4,156,371 bytes before host additions. Netlify received the playable page, three icons and a launch manifest. No archive, source, reference images, logs or previous production was deployed. Arroyo has its own unchanged project. Files in the private source ZIP include the operator's art references and review history.

The station starts offline. A field battery powers its gate, three terminals restore the reactor and seven malfunctioning drones return to the network before the final uplink. The player can lose suit power, retry a checkpoint or start over. A scripted desktop run and a separate synthetic touch run reached the ending with both jumps. The 44.08-second movie records the desktop run at 24 simulated steps per second. Audio was rendered separately from the run's 146 logged cue events through the same sound module. Noise samples vary. The capture is not a performance test or a recording of a human player.

## What transferred
The game reuses RenderForge V2 HDR rendering and assembly routines, BARROS native C++ transport, fixed-step player motion and collision, pose controls, material recipes and the audio mix. It adds an interactive profile with simulation, controls, effects, a five-stage mission, contact shading, a static hall reflection and predictive hall preparation. This is one working transfer. The station kit, probe volume, bespoke dressing and routes still have spatial assumptions. No broad compatibility or general game generation claim follows.

## Corrections from inspection
- The initial handheld ring and three alternate directions missed the operator's reference. A more recognizable geometric version still lacked convincing surface detail. ImageGen now supplies both player-facing masters. The HDR foreground preserves glove stitching, paint edges and small indicators. The focus opening looks into the live scene. Camera-space relief and limited zone lighting do not support a turntable view or full relighting.
- A blended transition made the glove translucent. The runtime now keeps one opaque pose active. Inspect proof/pose03/transition.jpg against proof/transition.jpg. The pose handoff is still perceptible. The generated fir image replaces flat triangular sprays. Two levels of bent branch geometry preserve gaps against the sky. The two short exploratory forest tests are evidence of feasibility only. They do not isolate GPU cost. The peaks still look soft and lit windows lack interior variation.
- Mouse testing caught a lost left click while holding the right button. Individual button events fixed the chord. A completed console no longer asks for another link. Approaching an incorrect new relay still resets the sequence. A phone test caught an empty drone list during automatic progression. The game now checks that a target is present.
- The phone revision removed virtual buttons and persistent HUD panels. A fixed four-pixel white dot is the only game overlay. Glowing rings indicate the next terminal. A touch cannot change sides mid-gesture. Canceled or dragged contacts never become taps. Auto-link and automatic sill traversal replace missing buttons. Rotating away from landscape or leaving fullscreen pauses play.
- A host badge intruded in the simulated installed launch. Installed play now uses its own active modal surface. Browser play requests native fullscreen. Unsupported browsers show installation guidance. The hosting badge remains on the normal page. Operating-system overlays remain outside page control.

## Evidence and limits
The public URL returned the playable edition. In Chrome's emulated 844 × 390 touch viewport the play surface entered fullscreen, the dot center measured (422,195), simultaneous drags and crossing worked, each tap generated one action, and hold-to-pause and resume worked. The separate installed-mode check simulated standalone status and a missing fullscreen API. These tests do not certify physical iOS or Android behavior. The phone route used pointer events and no direct position changes. No real handset was connected for acceptance.

| Desktop Chrome on A18 Pro | Seconds | Intervals | FPS | Median | P95 | P99 | Over 33.34 ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1280 × 720 | 20.02 | 1200 | 59.95 | 16.7 ms | 16.7 ms | 16.8 ms | 0 |
| 1920 × 1080 | 20.02 | 1191 | 59.50 | 16.7 ms | 16.8 ms | 16.8 ms | 3 |

Native 4× MSAA, WebGL 2, Chrome 159 via Metal. The repeatable real-time route moves and looks around the approach with firing, jumps and focus. Neither sample establishes sustained 60 FPS, thermal stability, or all-scene performance. Both completed with zero GL errors or lost contexts. The final system sample reported 52% memory free and about 1,039 MB swap used. The timing process reported a peak footprint of 127,398,632 bytes. That figure excludes complete GPU and browser-process accounting.

Clean extraction restored the locked dependencies from the local npm cache, rebuilt the native lighting and HTML byte for byte, then replayed the offline mission. Preservation checks cover the local Arroyo and Solstice receipts, the Arroyo web index, Frontier Ground's release, and the Continuity and Ascendant playables. No source changes were needed in those productions. Review proof/clean.log, proof/preservation.log, proof/challenge.json, proof/live/gestures.json and proof/frames.json for raw evidence.

The user's artistic decision and a physical phone trial remain open. Inspect the two-pose transition, high-frequency needles and framing around device cutouts in motion. This is a public playable release with private engineering records.
