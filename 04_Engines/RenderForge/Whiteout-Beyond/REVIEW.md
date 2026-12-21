# WHITEOUT — Beyond the Ridge
RF-GAME-015 | Isolated campaign candidate | RenderForge V2

## What changed

The Kestrel signal is a false ending. Its reply points back inside the research wing. Two cells open the service seam. The freight lift leads to a high crossing over a frozen drainage basin. Players can leave the route for three optional log caches before taking the valley grid into the power hall. A suspended diagram provides a circuit puzzle while the floor alternates between safe and hot intervals. Three cooling locks change the Custodian’s moving iris, warning interval and vulnerability. The final transmission resolves the campaign.

The old environmental assets, recorded sounds, foreground artwork, gesture roles, menus, renderer and native lighting path are retained. Only the successor changes the Kestrel shell. A native field covers the station. The added areas reuse the material library, sector lights and a repositioned shadow atlas. New art direction, independent concept and model critiques, and the original Custodian geometry are under ice. Gate 5 cleared local staging. The upper pivot silhouette still merits an in-motion review. Final artistic approval is open.

The first seven drones remain. Four objective-triggered patrols add ten encounters with fast high and heavier low variants. Cleared patrols stay clear within their running objective. The pool retires previous wrecks when it is reused. Checkpoint recovery restarts incomplete waves or iris phases. One-way lift access avoids a fall back into the shaft. The control prompt uses proximity, not precise aiming. The route map contains spoilers.

## Verification and limits

Both scripted Standard runs ended with 17 drones isolated, all three phases completed, one optional cache collected and a successful transmission. The desktop trace covers all 20 extension steps. The touch replay used synthetic pointers at 844 × 390 with its clock synchronized to simulation. Separate Chrome touch tests exercised zoom versus use, simultaneous movement and look, fullscreen, pause, cancellation and rotation. Browser tests verified persisted progress, retry, invalid-save fallback, four gate collisions, the lifted barrier and patrol retirement. The wrong circuit was rejected. Physical phone, on-device Safari, human difficulty balance and all difficulty permutations remain unqualified.

The 960 × 540 movie samples every second frame of a 24 Hz scripted run and uses an offline mix of 846 timed events. Runtime performance must be read from the real-time measurements below. Startup, pauses and individual battle spikes are outside these samples.

The standalone HTML is 7,654,057 bytes. Windup was 7,630,537 bytes. All scene content is embedded. Visibility prediction warms materials ahead of travel. Four groups release distant GPU geometry while retaining CPU scene objects and shared textures. The desktop route reported six warm-up events and five evictions including the return to the opening camera. Balanced mode can reduce distant tree visibility under pressure. The game still requires WebGL 2 and a floating-point target.

## Measured camera sweeps

The host reported an Apple A18 Pro and 8 GiB. Offline headless Chrome 159 used ANGLE Metal. Each resolution ran continuously for about 65 seconds. Each location contributed 20 seconds of requestAnimationFrame intervals after a 1.5-second warmup. These post-encounter camera sweeps measure browser pacing, not GPU execution time or sustained combat.

| Viewport | Area | Mean FPS | 95th percentile ms | Intervals above 33.34 ms |
|---|---|---:|---:|---:|
| 1280 × 720 | shore | 60.0 | 16.8 | 0 |
| 1280 × 720 | generator | 60.0 | 16.7 | 0 |
| 1280 × 720 | court | 60.0 | 16.8 | 0 |
| 1920 × 1080 | shore | 60.0 | 16.7 | 0 |
| 1920 × 1080 | generator | 60.0 | 16.8 | 0 |
| 1920 × 1080 | court | 60.0 | 16.8 | 0 |

## Handoff

Use README.md and capability.json for module boundaries, rollback and local build commands. The external BLACKBOX.json contains hashes and measured results. Evidence.zip includes event traces, representative frames, the cold rebake log and the verification ledger. Reproduction compares the native field and playable HTML. Movie and ZIP timestamps are outside that identity check.

The Windup release and production website were left alone. For rollback, use the previous Windup folder and its standalone HTML. No external release has been made from this revision.
