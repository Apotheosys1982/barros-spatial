# Arroyo · private release preflight
18 December 2026 / RF-PHOTO-012 follow-up / RF-RELEASE-013 planning only

Keep the full and compact files frozen. The owner singled out the exterior as portfolio material. Final acceptance and any publication decision remain with the owner. No staging for public deployment or change to the delivered application took place.

## Preservation and storage

The pre-cleanup and post-cleanup checks covered 253 Arroyo records, the byte match and signature of the installed launcher, 311 Solstice records and the Solstice receipt mirror. Aether was left untouched. The original checkout retains the source archive, IR, proof, references and review gallery.

The data volume started around 168 MiB free. Removing the explicitly selected local model reclaimed 6.33 GB and left 10 other manifests unchanged. The local restore record lives separately in Documents under Ollama Catalog. The remaining cleanup covered the uv package cache, pnpm store pruning, unlinked v10 package files and indexes with a defunct project link, and three unused temporary npx package installations. The npm download cache and installed project environments remain in place. Future package tool launches may need downloads. Listed cache sizes greatly exceeded physical space recovered. Free space rose from 6,376,952 KiB immediately before cache cleanup to 6,836,304 KiB immediately afterward. After profiling it measured 6,841,144 KiB or 7.01 GB. Treat that as working space below the desired 10–20 GB. Avoid large parallel builds. The next options are owner-selected archival of large recordings or other models. No personal media, project history or additional models were removed.

## Offline performance

The existing matched 60-second 1080p route in Photo/proof/routes.json shows 47.98 FPS for Solstice and 37.75 for Arroyo full, a 21.3% decline. Arroyo had 317 of 2,266 intervals longer than 33.33 ms. Compact measured 37.55 FPS. The standalone compact files grew from 14,859,004 to 16,125,942 bytes, up 8.53%. The earlier 720p and 1440p results lack matched Solstice controls in that run.

New measurements use the unchanged full file in offline headless Chrome 159 at 1920 × 1080 on the A18 Pro. Each 30 cm lateral camera move was run twice per configuration in reverse-balanced order, with 10 warmup and 64 measured frames per block. GPU queries alternate between the entire draw and the nested 1024 × 448 reflection render. No disjoint events, outstanding queries or GL errors occurred. The live target updated on every measured live frame and never on fallback frames. The half-density diagnostic uses the first half rounded up of each of seven instanced batches for fescue, Stipa, oaks, palms and mixed hedges. It retains static shadows and existing bounds. It changes spatial coverage as well as instance count.

| View | South glass | Plant batches | Median GPU ms | Median interval ms | P95 interval ms |
|---|---|---|---:|---:|---:|
| Listing | Live | Full | 27.23 | 32.50 | 36.6 |
| Listing | Local probe | Full | 23.46 | 29.10 | 31.2 |
| Listing | Live | Half | 23.62 | 29.80 | 32.9 |
| Listing | Local probe | Half | 20.50 | 25.50 | 27.7 |
| Glass | Live | Full | 21.33 | 24.85 | 27.9 |
| Glass | Local probe | Full | 16.04 | 19.40 | 23.7 |
| Glass | Live | Half | 19.50 | 23.25 | 26.0 |
| Glass | Local probe | Half | 15.56 | 19.00 | 21.0 |

The glass path cost 3.77 and 5.29 ms in full-density paired medians. This includes the change in visibility management when a secondary view is needed. The separate nested timer returned 19.96 and 13.48 ms at full density, much larger than the paired changes. Nested elapsed time can include queued work. Do not add it to the primary draw or budget it as isolated savings. Plant reductions saved 3.61 and 1.83 ms with live glass. These are short sensitivity tests. They cannot attribute the entire historical route slowdown. A useful next experiment would cull against the reflected frustum separately while retaining off-camera shadow casters. Compare foliage and reflected silhouettes in motion before considering any change to the default.

The run took 35.37 s. The time utility reported 545,013,760 bytes peak RSS, without an aggregate browser memory estimate. System free memory samples were 47%, 32%, 30% and 46%. Swap used stayed at 1,682.69 MiB at those samples. No sustained thermal claim. Reproduce locally from this folder using `node passes.mjs` and `python3 -B summarize.py` with the existing Photo dependencies and Chrome. A rerun replaces measurements.json. The summary columns after the condition ID are median GPU, nested GPU, frame interval, CPU submission, P95 interval and each block's GPU median. ID bit 2 enables live glass and bit 1 selects full density.

## Qualification and release boundaries

The scope review found no missing or stale evidence and retained 27 open items. The ten current items cover reference origin, sky illumination, glazing transmission, grass, wood, paving, temporal stability, physical convergence, sustained performance and owner approval. Seventeen inherited items remain separately tracked in Photo/scope.json including probe gaps, dynamic transport, canopy decode stalls, learned training, texture filtering and prior approvals. The new short comparisons narrow cost attribution only. The independent renderer's scalar_rgb path passed a minimal constant-light render after cleanup. The optional LLVM backend emitted an initialization warning. No new reference bake was run.

The 272-member private source archive had no matching absolute or parent paths, .env or key files, node_modules, .git folders or numbered Photo reference JPEGs in the filename screen. No /Users/ path was detected across 180 selected text files. Both HTML files contain Three.js and meshoptimizer author and permission strings. The archive has a separately named Three.js license. These checks cannot establish redistribution rights or replace a full content and dependency review. Keep the private evidence package separate. Prior recovery reused installed modules, encoded inputs and two verified light fields. Before a public release, verify a fresh isolated restore from the intended public inputs, review all notices and artwork provenance, test a sustained route with adequate disk headroom, and obtain explicit artistic and publication decisions.
