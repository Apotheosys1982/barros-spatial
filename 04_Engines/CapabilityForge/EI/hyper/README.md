# EI-ACQ-001 · HyperFrames · 2026-12-17

Qualified for local motion graphics using trusted HTML and CSS. Use for animated titles and overlays. Long footage, audio sync, cloud features and 4K throughput remain untested.

[HeyGen upstream](https://github.com/heygen-com/hyperframes) · [npm package](https://www.npmjs.com/package/hyperframes/v/0.10.46). The CLI declares Apache-2.0. Review separate dependency and media licenses before redistribution. Node 22.22.3 meets the package minimum of 22.19.0. Local pinned install with lifecycle scripts disabled added 79 packages in 6 s, occupying 121 MiB. npm reported zero known vulnerabilities for 80 audited packages. This check does not assess arbitrary composition scripts. Review inputs before rendering, avoid secrets and remote assets. The hf wrapper selects installed Google Chrome and disables CLI telemetry and update checks. Chrome and FFmpeg 8.1.1 were already available. The renderer uses a per-user cache lock.

## Reproduce from this folder

Run `npm ci --ignore-scripts` only to restore dependencies. Run `./hf lint demo` then `/usr/bin/time -p ./hf render demo -o final.mp4 -w 1 -f 24`. Remove node_modules to reclaim space.

[Orbital study](demo.mp4) is the renamed final.mp4. Source in demo/index.html. Lint passed with no findings. One warm run took 4.29 s wall time including CLI startup and 3.2 s reported rendering, using one worker and browser GPU capture. H.264 at 640 × 360, 24 fps, 3 seconds, 915.4 KB, silent. FFprobe counted 72 frames and FFmpeg decoded 72 distinct frame hashes (last line of probe.log). See benchmark.log and preview.png.
