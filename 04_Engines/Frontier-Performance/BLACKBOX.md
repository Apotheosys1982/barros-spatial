# Frontier Ground • Performance Recovery
## FG-PERF-002 technical receipt

**Decision — local review candidate.** The 30 FPS observation reproduced on an empty page. The expanded game had measurable work worth removing, particularly while decorating or inside a lodge. CPU savings vary by scene. A general doubling of frame rate, uninterrupted 60 Hz and operator acceptance remain unverified. No PURRCORE production or public rollout. The previous game, desktop target and hosted build were left alone.

[Standalone](dist/index.html) · [Recording](Frontier-15min.mp4) · [Timing and resource tables](MEASUREMENTS.md) · [Visual inspection](VISUAL.md) · [Comparison](comparison.html) · [SimulationForge](SIMULATIONFORGE.md) · [Prior qualifications](qualifications.csv) · [Current scope](scope.json)

### Reproduction and pacing

This is a separate copy of Recreation & Imagination. Its standalone grew from 4,404,876 to 4,412,564 bytes (+7,688 bytes, 0.175%). The original WorldForge build is the earlier comparator. Baseline hashes and previous ledger identity are in evidence/baseline.sha. The new file was rebuilt using pinned dependencies in a separate temporary directory. See evidence/reproduction.log and README.md. The zip includes both prior standalones for comparison and rollback. Export any personal room designs first because storage for local files can depend on path.

On Mac17,5 with Apple A18 Pro, 8 GiB, macOS 26.5.2 and Chrome 159.0.8154.108, the first uncaptured trial measured 30 callbacks/s on the blank page and both old games. The focused window agreed. Low Power Mode was on and the panel reported a 60 Hz maximum. Removing synchronization and rate limiting in an isolated process produced about 164 and 139 callbacks/s on the original and expansion. Those figures measure throughput only. No such flags are needed by the game. No user settings were changed. No application-side 30 FPS limiter was found. A later trial reached 60 even without capture in the headless browser. That variation means capture alone cannot explain the change. The control identifies browser or host pacing as a common limit but cannot distinguish the precise OS, display or Chrome cause.

### What changed and what it bought

The profiler found hidden wildlife instance updates, sports poses and trampoline geometry preparation in occupied lodges. It did not find twelve concurrent room renders. The revision preserves the separate room renderer and adds per-activity clocks, visibility filtering, shared furniture leases, approach-based preparation and villa batching. The active character and visible play keep full response. No lower-resolution target, new art, global animation slowdown or feature removal.

Three order-rotated trials per release used five matched balanced daylight cameras at 1280 × 800. The original, expansion and revision all delivered 60.00 callbacks/s on that short route. Against the expansion, average draw submissions fell from 935 to 839 (10.3%) and triangles from 546,285 to 512,191 (6.2%). Median JS callback cost changed from 4.20 to 4.30 ms and GPU elapsed from 7.82 to 7.73 ms. The small difference does not establish an overall frame-time gain. Fresh-page readiness medians were 814 and 817 ms.

The separate furniture editor check improved from 2.40 to 1.70 ms median JS and 3.96 to 3.28 ms GPU. Bird play measured 4.10 to 3.90 ms JS and 7.59 to 6.57 ms GPU. In the shorter, instrumented workload the bird CPU result instead got worse (6.66 to 10.11 ms). Do not extrapolate a uniform win. In that same instrumented pass mean CPU time went from 4.60 to 3.09 ms in a lodge, 9.96 to 6.31 ms near indoor sports and 9.80 to 8.94 ms on the deck. The timed sections overlap. The main five-view run showed higher median GPU times in overview and pool despite fewer draws. See the outdoor follow-up below.

### Sustained route

The single offline recording includes the title and 15 automated loops through activities. It uses game destinations, preset cameras, keyboard controls and direct character switches. It is a stress run with repeated routes. The file is a silent 960 × 600, 8 FPS sample. Timing comes from the browser at 1280 × 800. Across 55,262 intervals and 928.6 s of game timing the average was 59.51 FPS. Median was 16.70 ms, p95 and p99 were both 16.80 ms. Of 261 intervals over 25 ms, 236 were in the pool and garden windows. Twelve reached 50 ms. The longest was 2,966.5 ms around 600 s, near bird entry and the first dusk transition. No long frames were removed. A single sustained run on the new revision does not establish sustained improvement over the expansion.

No HTTP request, recorded page error or sampled WebGL loss in this run. All sampled thermal states were nominal. Sampled JS heap peaked at 129.9 MiB and Chrome process RSS sum at 1,343.6 MiB. These are sampled high points, not total unified memory use. The run recorded 728 cumulative deck landings and advancing sports scores. H invoked Step outside near a pendant, as visible around 00:45, so editor measurements come from separate trials.

### World state and prior evidence

Both 12-room circuits preserved serialized layouts. Median entry including transition was 161.5 then 159.5 ms. After eviction and forced collection the second circuit retained 1,076–1,080 renderer geometries, 29 textures and zero outstanding furniture references. Heap after the last exit was 90,592,391 then 90,498,339 bytes. The first circuit warmed caches. These samples show a plateau over two circuits only. A controlled room occupant cleared a new furniture footprint, advanced 15 times between offscreen samples and resumed at the same position with less visit time remaining. An accelerated 1,800 s simulation reached four simultaneous riders. The synthetic deck probe reached five. Absolute worst-case concurrency was not established.

All 318 original evidence hashes verified. The previous ledger contains 799 tracked instructions and 208 partial lines. The carry-forward table assigns eight directly to performance, 19 related and 181 other. Eight lines have specific supporting evidence here, including two related lines. The remaining 200 retain open dispositions. The original ledger was not rewritten. These are document addresses, not counts of features or bugs.

### First dusk and startup

An isolated preset change on the reviewed standalone linked 24 additional WebGL programs and produced a 217 ms peak on the first blue-hour switch in both samples. Repeating that switch linked none, with a 17 ms peak. A test-only variant kept the exterior light slots present at zero intensity. Neither first switch in that variant linked a new program or exceeded 17 ms. One first start took 2,623 ms against 1,148 ms for the reviewed build. A repeat and four additional starts were close to one second. Five-view daytime GPU medians varied from 9.67 to 12.25 ms on the reviewed file and 8.61 to 11.50 ms on the test variant. The link event is reproducible. It has not accounted for the full 2.97-second pause. The timing also coincides with an activity switch. The experiment is kept in tools/dusk.mjs for separate evaluation. Only the reviewed file went through the full endurance run. A cold-cache trace with the automatic dusk crossing outside bird mode is needed before attributing that pause and promoting a lighting change.

### Feature coverage and remaining scope

The regression runner checks portal entry and return, layouts, villa furniture, character continuity, clock transitions, springs, court scores, rides, movement, tagging, versus play and Wildwood. The touch trial used 844 × 390 Chrome emulation. Two contacts, cancellation, editor selection and undo, and three successful timed splash tests ran. This does not establish physical-phone performance. See evidence/runner.log, checked.json in the same directory, and the individual JSON and text logs.

A limited set of animated comparisons cannot establish uninterrupted motion at every camera boundary. Some visible tracking remains per-frame. The renderer filters by scene and frustum without general wall occlusion or new geometric decimation. There is no standalone export proof for each mini-game. No GPU-residency maximum or full object allocation trace was measured. See scope.json for the itemized boundaries. The operator retains artistic acceptance and release authority.

### Outdoor follow-up and interpretation

The final unrecorded foreground checks measured 59.95 FPS on blank, 59.98 original, 59.99 expansion and 59.98 revised, with all pages focused. The longer outdoor samples held 60 callbacks/s on both releases. In forward and reverse order the pooled unrecorded overview GPU median rose from 8.82 to 10.01 ms and pool from 8.80 to 12.04 ms. During capture the respective comparisons reversed, from 9.44 to 7.59 and 9.11 to 7.62 ms. Individual expansion passes alone varied from 7.47 to 12.67 ms at the pool.

In a separate one-page switch test, villa grouping reduced average draw calls in both views. Median GPU time moved from 9.96 to 9.74 ms in overview but 11.47 to 12.69 ms at the pool. Pool p95 was 14.38 versus 14.17 ms. The last windows overlapped short build tooling activity on the host. Keep the grouping for the evaluated candidate, with pool cost explicitly open before promotion. A narrower set of batches grouped by spatial cell is a candidate if repeated pool traces confirm a cost. The strongest verified gains are fewer submissions, less work in the editor and selective suspension of hidden activity. This is not a general GPU speedup.

### Rebuild record

The first isolated assembly exposed a missing transitive input. GameAudioForge reads the original WorldForge house layout. The packaging inventory now includes that module. The subsequent clean offline install and compile matched the tested file byte for byte. The archive is a private engineering handoff. Run the instructions in README.md from a copy before replacing any evidence.
