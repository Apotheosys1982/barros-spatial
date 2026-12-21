# ALPINE 1.5.0 · Sustained performance

Apple A18 Pro 8 GB · Chrome headless · 844 × 390 at 1x · offline desktop resources. This run used the packaged game in a fresh headless browser. It alternated one single Expert demonstration with two expert duels. The test measured animation frame callback intervals, including transitions between runs. These measurements do not certify GPU presentation, native display resolution or a physical phone.

**900.5 seconds · 8 completed descents · 53,987 intervals**  
59.959 FPS, p50 16.70 ms, p95 16.70 ms, p99 16.80 ms, maximum 150.00 ms. The nominal target is 60 FPS. Longer intervals occurred.

| Segment | Seconds | Mean FPS | p95 ms | p99 ms |
|---|---:|---:|---:|---:|
| Summit Overlook | 89.6 | 59.66 | 16.80 | 16.80 |
| Serpent’s Spine | 156.0 | 59.96 | 16.70 | 16.80 |
| Glacier Divide | 126.1 | 60.00 | 16.70 | 16.80 |
| Thunder Basin | 147.4 | 60.00 | 16.70 | 16.80 |
| Timberfall | 210.0 | 60.00 | 16.70 | 16.80 |
| The Crown Drop | 73.1 | 60.00 | 16.70 | 16.80 |
| drop | 43.6 | 60.00 | 16.70 | 16.80 |
| Victory Runout | 27.3 | 59.97 | 16.80 | 16.80 |
| deceleration | 22.5 | 60.00 | 16.70 | 16.80 |
| powder | 4.7 | 60.00 | 16.80 | 16.80 |

Segment totals reflect state at sampling time. Flight and carve phases have their own rows. Groups shorter than 61 frames are omitted. The full run includes them.

The peak summed process tree RSS was 927.5 MiB sampled every five seconds from 2026-12-21T03:17:37Z through 2026-12-21T03:29:11Z. This includes shared pages and the test runner. It omits the start of the session and may miss short peaks. The largest sampled JS heap was 391.0 MiB. The uncompressed runtime is 107.68 MB. Network transfer varies by encoding and cache.

## Host snapshots before and after

```
Mon Dec 21 03:14:11 UTC 2026
Now drawing from 'AC Power'
 -InternalBattery-0 (id=22610019)	82%; charging; 2:40 remaining present: true
Note: No thermal warning level has been recorded
Note: No performance warning level has been recorded
Note: No CPU power status has been recorded
vm.swapusage: total = 2048.00M  used = 1097.12M  free = 950.88M  (encrypted)
System-wide memory free percentage: 45%

Mon Dec 21 03:29:13 UTC 2026
Now drawing from 'AC Power'
 -InternalBattery-0 (id=22610019)	84%; charging; 3:51 remaining present: true
Note: No thermal warning level has been recorded
Note: No performance warning level has been recorded
Note: No CPU power status has been recorded
vm.swapusage: total = 2048.00M  used = 1097.12M  free = 950.88M  (encrypted)
System-wide memory free percentage: 40%
```

[Raw timing and system snapshots](sustained.json) · [Process samples](resident.json) · [Offline regressions](regression.json) · [Live Chrome mobile emulation](live-smoke.json)
