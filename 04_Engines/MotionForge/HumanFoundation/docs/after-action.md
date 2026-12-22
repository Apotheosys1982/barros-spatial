# MF-FOUNDATION-002 · C01 and C02 · Private review

The canonical mannequin has a distinct neck, sloped shoulders and a single smooth mitt per side. The shared rig supports 49 postures, seven settings profiles, three monochrome passes and a reusable contact solver. [Open the lab](../HumanFoundationLab.html) or [watch the contact transition](../proof/Contact.mp4).

## What failed and what changed

The operator identified a permanent shrug. The original 90 mm vertical spacing between cervical and head pivots, high shoulder centers and thick overlapping caps compressed the neck. C01 moved the head pivot to 1.615 m, the cervical pivot to 1.472 m and the neutral shoulder centers to 1.391 m. It tapered the traps and shoulder volumes, revised the clavicle and preserved the arm segments. The operator's four turnaround and eight movement panels guided proportion checks. These dimensions are internal rig choices. [Matched views](../proof/comparison0.png) · [Movement study](../proof/Reference.png) · [Neck and shoulder motion](../proof/Cervical.mp4).

The operator then identified a hooked wrist. The old support target reached the requested point with fixed signed roll and a downward-sloping hand axis. Wheel's palm normal pointed up at Y +0.983. The angle between forearm and distal direction was 105.13°. The solver now orients the support frame separately, distributes forearm roll, corrects the elbow guide, lowers the wrist centre to the pad height and moves Wheel's wrist under the arm. Y is now −1 and bend is 81.61°. The measured pad gap is zero on both sides. The mitt was propagated by changing one canonical surface. [Before and after](../proof/Wheel.png) · [Floor](../proof/Contacts1.png) · [Equipment](../proof/Contacts2.png).

## What the checks establish

The local rig suite measures fixed segment lengths, hierarchy, reproducibility, joint edits and 10 sequence variants. The surface has one connected component. The contact suite measures each hand's position, normal, distal direction, plane gap and support-relative drift. It also tests a deliberately restrictive angle limit. It sampled Wheel movement, floor approach and release, two planted transitions and four moving grabs. A prototype approach dipped 23 mm below the floor. The corrected approach preserves hand clearance. The original elbow seam and preceding source remain in proof/C02. The virtual board is a plane and outline.

The offline Chrome run exercised desktop controls, a touch viewport and deterministic repeated PNG export. The 12.25-second moving sample averaged 59.92 FPS at 1120 × 700 on the A18 Pro, with 16.7 ms p95 and 33.3 ms worst interval. DOM ready took 444 ms. Peak sampled JavaScript heap was 44.7 MB. The timing harness reported 13.64 s wall time and 226689024 bytes maximum resident set. This excludes aggregate GPU accounting. The sample precedes the final surface fade. [Measurement](../proof/performance.json) and [tested build digest](../proof/C02/performance.sha256) are scoped to that revision. No repeat or extended benchmark.

## Review limits

The family paths are authored approximations. Some interpolations, hip compression, overlapping limbs and support changes still need human review. Wheel plays a supported arch adjustment. No full standing-to-backbend entry is claimed. Ground reaction forces, clinical limits, all possible manual edits, arbitrary obstacle collisions, balance and physical phone behavior remain unqualified. No character-specific production, paid processing, model replacement, public deployment or production promotion. The frozen file audit covers the recorded 90 paths. Review and accept or reject the anatomy before any production use.

[General](../proof/General.png) · [Athletic](../proof/Athletic.png) · [Snowboard](../proof/Snowboard.png) · [Yoga](../proof/Yoga.png) · [Board motion](../proof/Snowboard.mp4) · [Yoga motion](../proof/Yoga.mp4) · [Ledger](../proof/ledger.jsonl) · [Technical evidence](../proof/BLACKBOX.json)
