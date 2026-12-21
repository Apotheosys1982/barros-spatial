# Frontier Ground • BLACKBOX local inspection

FG-EXPANSION-RECREATION-001 • Recreation & Imagination

The playable and the editable project are staged separately from WorldForge. No external publication. Technical results below apply to the sampled configurations. Review scope.json for the full instruction ledger, README.md for the integration matrix, HABITAT.md for saved rooms, and evidence/independent.md for the separate visual review. Gate 5 passed. Gate 6 needs operator inspection and artistic acceptance.

## Preservation and matched comparison

The two balanced rooftop samples use the same camera in offline Chrome at 1280 × 800. The start figure measures a fresh page reaching the instrumented scene. It is a single observation per build, with no OS cache flush. Calls and triangles are point samples. The performance comparison preceded the final camera adjustments.

| Build | HTML bytes | Start ms | FPS | Calls | Triangles | SHA-256 |
|---|---:|---:|---:|---:|---:|---|
| base | 4,310,756 | 949 | 30.00 | 952 | 445938 | 756ff10b6caa4ae6e6063a55751ebb7571438fd5f34e79ad8662cb0eddff41db |
| current | 4,404,876 | 1055 | 30.00 | 1155 | 571486 | 5a68fea21a838d03bd4a9f5905491751add5e3632d1f219932a32a073667d394 |

The revised game adds 94,120 bytes and submits more geometry. An earlier unmatched baseline sample reached 60 FPS (base-original.json). This variation prevents attributing a frame-rate change to the expansion. The preferred 60 FPS was not demonstrated in matched or sustained testing.

## Final offline runs

Chrome on an 8 GiB Mac. Desktop at 1280 × 800 and Chrome touch emulation at 844 × 390. Frame intervals are browser animation callbacks, not GPU timestamps. Stage durations exclude travel and input setup. Raw intervals, browser errors, network requests, memory pressure and swap are in desktop.json and mobile.json.

| Run | Stage | Seconds | FPS | p95 ms | p99 ms | Longest ms | Peak sampled riders anywhere |
|---|---|---:|---:|---:|---:|---:|---:|
| desktop | shared deck | 36.0 | 30.00 | 33.40 | 33.40 | 33.5 | 3 |
| desktop | court | 31.0 | 30.00 | 33.40 | 33.40 | 33.5 | 2 |
| desktop | lodge | 27.0 | 30.00 | 33.40 | 33.40 | 33.5 | 1 |
| desktop | editor | 16.0 | 30.00 | 33.40 | 33.40 | 33.5 | 0 |
| desktop | party | 13.0 | 30.00 | 33.40 | 33.40 | 33.5 | 1 |
| mobile | shared deck | 6.0 | 30.00 | 33.40 | 33.40 | 33.5 | 3 |
| mobile | court | 6.0 | 30.00 | 33.40 | 33.40 | 33.5 | 2 |
| mobile | lodge | 5.0 | 30.00 | 33.40 | 33.40 | 33.4 | 2 |
| mobile | editor | 4.0 | 30.00 | 33.40 | 33.40 | 33.4 | 1 |
| mobile | party | 4.0 | 30.00 | 33.40 | 33.40 | 33.4 | 1 |

* desktop recorded 123.0 seconds of intervals. Peak sampled browser process RSS sum was 1066.7 MiB and sampled JS heap peaked at 134.3 MiB. Party scored 3 hits in 3 launches.
* mobile recorded 25.0 seconds of intervals. Peak sampled browser process RSS sum was 1299.6 MiB and sampled JS heap peaked at 147.2 MiB. Party scored 3 hits in 3 launches.

RSS is sampled at stage boundaries and shared pages can be counted twice. Heap is sampled about once a second. Neither measures total GPU or unified memory consumption. No page errors or HTTP requests were observed in these two runs. Touch checks include concurrent movement and camera gestures and cancellation. Real phone performance, browser storage limits, thermal stability and long-session memory bounds remain unqualified. The party benchmark includes a stationary hoop as a timing control after inconsistent moving-target trials. The walkthrough includes misses.

## Behavioral and continuity checks

* All twelve distinct rooms opened. Entry took 196–286 ms including input and fade. Maximum return offset was 0. See portals.json. continuity.json records controlled room co-occupancy, switching, saved lighting and five actor handoffs. The occupancy fixture isolates switching from autonomous arrival. Habitat browser harnesses test layout validation, history, import, persistence and villa collision updates.
* During 1,800 accelerated simulation seconds, companions visited nine rooms autonomously and as many as five shared the deck. Orange swam four times for 43.12 seconds total and silver twice for 17.28. One shorter run had no swimming. A stalled route was corrected and its rejected trace retained. These are simulations, separate from browser frame measurements.
* Actual title controllers over 600 simulated seconds recorded orange pool entries falling from 28 to 9 and silver from 31 to 11. Use title-actual.json. The preliminary route approximation in title.json predicted 10 orange entries. The excess affected both coats in this sample. This does not establish a unique cause in other modes.
* The isolated deck test counted 3,044 landings across six riders, zero measured crowd overlap and six safe exits. The party harness exercised 24 perch fixtures and 160 reaction events. See party-bounce-results.json.
* Seeded 180-second kitten testing logged 20 goals, 14 baskets, 20 pin scores and 14 agility finishes without player scoring. A separate player case scored once in each. See kitten-tests.log. The eight original regression logs cover behavior, ramps, house, park, rides, scoring, versus and Wildwood.
* The 49.76-second continuous recording starts at the menu and uses the in-game Outings menu for travel. It shows shared bouncing, court play, room entry, editing and exit, splash play and flight. Offline Chrome input was automated and game audio captured. See walkthrough.json. The separate reviewer rechecked the dismount and ladder after camera corrections. All 34 album frames and enlarged views decoded offline.

## Handoff and open work

The archive rebuild used a fresh extraction, cached npm dependencies, and a byte comparison. See reproduction.log. The original standalone is retained under WorldForge. Use it for rollback. Export room data before changing paths. The build needs no server. Rebuilding needs Node and the locked packages.

Wild companions represent species alongside existing roaming animals. The new planner does not control every individual. Rooms show staged window views, use a bounded local light budget and occupy independent coordinates. The villa editor covers selected ground-floor furniture groups. Fixed architecture remains fixed. Arbitrary crowded room edits, every mode and avatar combination, fine audio balance and visual equivalence across all hardware have not been exhaustively tested. No dedicated room reverb is claimed. The scope review records open qualifications and is not a release certificate.
