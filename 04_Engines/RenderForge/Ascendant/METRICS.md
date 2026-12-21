# Ascendant • local measurements

Chrome 159.0.8154.108 offline via Playwright, ANGLE Metal, Apple A18 Pro, 8 GiB unified memory. Captures have DPR 1 unless otherwise marked.

| Test | Resolution | Mean FPS | p95 ms |
|---|---|---:|---:|
| Camera route, 400 timed requestAnimationFrame intervals | 1280 × 720 | 55.18 | 23.7 |
| Same route | 1920 × 1080 | 39.58 | 35.8 |
| Lounge, synchronized pixel readback | 1280 × 720 | 42.60 | 23.9 |
| Same readback | 1920 × 1080 | 28.94 | 36.8 |
| Same readback | 2560 × 1440 | 19.86 | 54.8 |
| Same readback | 3840 × 2160 | 13.20 | 77.3 |

The 30 FPS interactive target was met in both route tests. A sustained 60 FPS was not demonstrated. Readback forces synchronization. High-resolution inspection has real cost. The main route reported a rounded JS heap of 491,000,000 bytes, 111 textures and 273 geometries. This excludes native and GPU allocations. Theoretical 4K 4× half-float color plus resolve is 331,776,000 bytes before depth, textures, shadow maps and other buffers. CPU production bake took 182.49 seconds. No adaptive resolution was used. The standalone HTML is 49,395,680 bytes. The prior Zenith route on file averaged 30 FPS. System conditions differ, so these figures do not establish a controlled speedup.
