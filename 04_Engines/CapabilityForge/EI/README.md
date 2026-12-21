# EngineeringIntelligenceForge · EI-ACQ-001

## Existing technology inventory first

Search locally by operation before building or acquiring. Run `python3 inventory.py retarget` to include existing capabilities, installed tooling and the [animation evidence](animation-inventory.json). Run `python3 inventory.py --check` to detect missing or changed animation evidence. This command checks stored bytes. Refresh OAuth, entitlement and programmatic access separately. Record the unmet need before new discovery. See [MotionForge qualification](../../MotionForge/Inventory-001/README.md).

Open [Drop Notes](lab/index.html) in Chrome. Press 1 through 7 or click Drop a note to enable audio and launch a ball. Compare Bloom on and off. [Orbital study](hyper/demo.mp4) is a separate silent motion specimen.

## BLACKBOX results

Apple A18 Pro, 8 GiB unified memory, macOS 26.5.2, Node 22.22.3. Chrome 159 headless offline at 960 × 540. [First run](evidence/first.json) and [clean restore](evidence/run.json) both passed without page errors or HTTP requests. The second run recorded 41 contacts above the speed threshold, up to 29 live particles per emitter and a peak meter reading of −19.5 dB. Audio was metered, not auditioned. Frame intervals over 90 animation frames after 10 warmups yielded 60.00 FPS with bloom and 59.96 direct, p95 18.8 and 18.7 ms. These are short display-limited samples in fixed order with variable contact timing. No GPU cost or game performance inference. Inspect [bloom](evidence/bloom.png) and [direct](evidence/direct.png) for presentation, not pixel differences.

The standalone lab is 5,345,271 bytes including inline WASM. Lab dependencies occupy about 91 MiB and HyperFrames 121 MiB on disk. Both initial npm audits reported zero known vulnerabilities. This does not establish safety. Clean installs restored 13 and 79 packages. [Motion results](hyper/README.md) include the first timing. A second one-worker encode after restore also decoded to 72 unique frames. FFmpeg is a host tool under GPL terms on this machine. Do not bundle that binary. See https://ffmpeg.org/legal.html.

## Decisions and implementation boundaries

| Tool | Local use and constraints | Next application |
|---|---|---|
| Three.js | MIT renderer and rounded meshes, matches WorldForge release | Keep shared version |
| Rapier | Apache 2.0 compat build, WASM, 60 Hz fixed steps with contact queue | Compare movable props with existing collisions in isolation |
| three.quarks | MIT batched reusable emitters, compatible Three peer | Try pooled splash particles before replacing effects |
| postprocessing | Zlib composer and mip bloom, extra render targets | Optional quality setting pending larger scene timing |
| Tone.js | MIT gesture-activated polyphonic synth with meter | Route into existing audio buses before product use |
| HyperFrames | Apache 2.0 CLI, trusted HTML only | Offline titles and short motion tests |
| LYGIA | [Prosperity 3.0](review/LYGIA-license.md), 30-day commercial trial, no continuing commercial clearance | Archive inspected only. Keep original shader math |
| Blender MCP | Missing host, privileged Python bridge | Keep existing Sculta tooling until isolated Blender qualification |

Retain [dependency notices](lab/NOTICES.txt) with the lab. Permissive licenses still carry notice obligations. No commercial clearance for the entire toolchain. [Interop](interop/README.md) and [model matrix](models.md) cover outstanding candidates including memory and code versus weight restrictions. EngineWire has a vendor reference only. No remote jobs, MCP listeners or model downloads. Deferred packages have no measured install footprint or throughput. No game integration or changes to accepted builds.

## Rehydrate and acquire

From this directory with the [host tools](manifest.json), run

    python3 regression.py
    python3 acquire.py restore
    python3 acquire.py test
    python3 acquire.py watch
    python3 acquire.py discover 'threejs particles language:TypeScript'

Restore replaces only local node_modules in lab and hyper. Test rebuilds HTML and refreshes browser captures and run.json, then decodes the supplied MP4. To regenerate motion follow hyper/README.md. Check the archived hashes before rebuilding. The first discovery call failed before registry initialization. After initialization GitHub supplied five matches and four new candidates remained after filtering. Watch compared seven npm pins. Both commands are repeatable, require network and never auto-install. For ongoing foreground monitoring run the following and stop with Ctrl-C.

    while true; do python3 acquire.py watch && python3 acquire.py discover 'threejs particles language:TypeScript'; sleep 86400; done

[Inbox](inbox.json) → [review registry](registry.json) → qualification → isolated install → smoke test → specimen integration → benchmark → scoped acceptance → reusable package. Product integration is separate. Review the [graph](graph.json), licenses, hardware, hooks and exact lockfile integrity before approving any new pin. Local manifests detect accidental changes and are not signed supply-chain attestations. Preserve previous receipts before promotion. See the repository engineering-intelligence skill for the review procedure.
