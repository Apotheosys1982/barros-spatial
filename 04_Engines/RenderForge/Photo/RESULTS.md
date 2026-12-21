# Solace Garden Residence · Arroyo
## RF-PHOTO-012 · Private after-action report

The revision adds a Southern California yard to the 543 ft² Solace plan. Start with Review.html to drag between 15 paired cameras. Arroyo.html is the full offline walkthrough. Arroyo-compact.html is a separate standalone file. Neither requires a network connection. The film is a fixed-step 720p capture of the 39-second tour. The two 3840 × 2160 JPEG inspections in proof/4k were rendered with native HDR buffers. No 4K interactive rate is claimed. The stucco camera is intentionally a close inspection within the walking exclusion radius. The actual guided route remained clear.

### What changed

The original roofline, room plan, entry screen, terrace seating, woven finishes, cabinetry and circulation were retained. Five neighboring structures, tiled roof profiles, downspouts, palms, oaks, foreground flowers, bent grass, gravel margins, planters, lemon fruit, coiled hose and service paving now supply receding layers, contact points and reflected surroundings. These are modeled objects. The supplied references remain outside the executable. Their source and photographic status are unknown.

The light comes from one authored daylight configuration. The native C++ rebake took 241.17 seconds for closed and open entries. Caches reused both fields during subsequent landscaping changes. Exterior context contributes direct shadows and reflected detail. The interior volume still uses house and room inputs and excludes garden bounce. Three unresolved invalid probes per state remain. A sky gradient, angular cloud modulation, cooler sky fill, shadowed leaf transmission, overhang and local contact approximations complement the native fields. The HDR pass retains multisampling and applies white balance and a restrained highlight shoulder before ACES. The entrance remains deep in shade.

The two south windows share an oblique clipped view of the garden. Their planes differ by 4 mm. The cropped live target adds an estimated 5.51 MB with depth, plus an extra rendering pass when needed. Other windows use local probes. When that pass is required the visibility manager keeps reflected geometry available. The shower and vanity retain their own logic. The separate clear, static-coated and live-coated inspections isolate two different changes. Solar-control attenuation is an approximation, with no product data or spectral validation. Compact and full use the same optical model.

### Three comparisons

**Reference imagery to constructed scene.** See brief.md and proof/blind.md. One independent agent preferred the first candidate in seven paired images with one tie. An independently randomized review by a second agent favored the frozen build in all eight views, only slightly for the grass. Both sets use known development angles. These are qualitative preferences by agents, without a human panel. Shadows, glazing, planting and context show the clearest gains. Angular leaves, repeated trunk forks and stone pores, orange grain across several surfaces, relatively bare gables and lost door detail still distinguish the scene from the strongest supplied examples. Rooms retain their earlier quilt inflation and dark lower cabinets. The separate art trial records and the 39 observed authored features establish correspondence only.

**Independent light transport to Chrome.** Each comparison exports the actual camera, mesh trees, geometry, instance transforms and material inputs. Independent Mitsuba scalar CPU transport does not read the native irradiance fields. The final two cameras were withheld until the final binary was pinned. No correction followed their release.

| View | Samples/pixel | Seconds incl. export | Linear RGB MAE | Coarse luma MAE /255 | Native luma MAE /255 | Seed check coarse / fine |
|---|---:|---:|---:|---:|---:|---|
| facade | 256 | 135.4 | 0.1156 | 23.17 | 28.11 | pass / open |
| orchard | 24 | 18.4 | 0.1131 | 21.57 | 28.62 | pass / open |
| blind-glass | 24 | 20.0 | 0.0545 | 24.59 | 31.82 | pass / open |
| blind-interior | 24 | 21.0 | 0.1513 | 29.32 | 34.11 | pass / open |

The approach used 640 × 360. The remaining shots used 480 × 270. Coarse consistency between independent batches does not imply correctness. All four failed the fine consistency limit. Even at 256 samples fine grain remains uncertain. The held-out porch center averaged 54.2 in Chrome and 20.9 in Mitsuba. The interior region averaged 58.0 and 28.3. This is a visible brightness discrepancy. The display transform replay differed by less than 0.014 levels, making a display conversion bug an unlikely explanation. Different sky radiance, fill, material proxies and difficult refracted paths remain possible contributors. A brighter window cannot identify transmission error alone. See reference/README.md. The 65-position withheld traverse recorded no clearance or jump flags.

For the orchard, masked absolute RGB differences from the mesh-based physical reference were 25.87 for mesh, 41.63 for Gaussian and 35.70 for hybrid. The reference uses the mesh geometry by design. Approximate grove buffers were 1.64, 0.50 and 1.04 MB respectively. Hybrid remains the inherited resource compromise, with selectable mesh for inspection. The 72-frame 960 px tests were close to display cadence, which cannot establish a speed advantage. The Gaussian layer uses compiled original crowns. No learned Apple Silicon reconstruction was performed.

**Full to compact.** Selected WebP sources reduce total standalone bytes from 36,402,254 to 16,125,942, a 55.7% reduction. Relative to Solstice, both files grew approximately 1.27 MB. The four-file modular layout totals 36,402,139 bytes. These are distribution sizes. Scene geometry buffers alone were estimated at 17.73 MB. The twelve still comparisons showed mean absolute channel differences of 0.10–0.39/255, with individual differences up to 13. In the 936-frame 960 × 540 test, an 8-pixel lattice measured 0.261/255 mean error and 0.413/255 mean frame-to-frame residual change. The modular variant was exact on that lattice. The 69 full-resolution culling comparisons at the test viewport were pixel-identical. Forced eviction and predictive restoration completed. Reload stutter outside these paths remains possible.

### Runtime behavior

Apple A18 Pro, 8 GiB unified memory, offline headless Chrome 159. Warm guided path, first 39 seconds repeated as needed. Frame and CPU/GPU columns are milliseconds. GPU timer queries sample every eighth frame where available. These single runs do not measure sustained thermals.

| File | Resolution | Time | FPS | Median | P95 | P99 | Frames over 33.33 ms | CPU submit median | GPU median |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Solstice | 1080p | 60 s | 47.98 | 20.4 | 28.0 | 31.6 | 11/2880 | 2.6 | 16.7 |
| Arroyo | 1080p | 60 s | 37.75 | 25.2 | 38.6 | 44.0 | 317/2266 | 3.1 | 19.5 |
| Arroyo-compact | 1080p | 60 s | 37.55 | 25.1 | 38.5 | 43.2 | 326/2253 | 3.1 | 20.0 |
| Arroyo | 720p | 39 s | 55.81 | 16.7 | 27.6 | 33.3 | 21/2177 | 3.6 | 13.1 |
| Arroyo | 1440p | 15 s | 26.55 | 34.3 | 53.3 | 57.7 | 238/399 | 3.8 | 29.3 |

The full file averaged about 21% fewer frames per second than Solstice at 1080p. Around 14% of its intervals exceeded 33.33 ms. The new overall scene cost is measured. Individual cost attribution across the canopy, glass, lighting and landscape needs controlled timing with each contribution disabled. Archive compression alone cannot guarantee smoother playback.

The initial parallel test exhausted available space after system swap expanded. The previous launcher and releases were preserved. Temporary caches and duplicate local previews were reclaimed, and the affected checks reran serially. The old queue status is unreliable. See proof/qualification.md, proof/residence-failed.log, proof/resume.log and proof/pressure.log. Swap was approximately 1.05 GB at the first sample and 1.92 GB during the later browser tests, machine-wide. Do not run large concurrent tests with little disk space.

### Recovery and disposition

The source package contains the editable IR, modules, original locked artwork, WebP derivatives, native tracer, compiler, material recipes and verification tools. README.md describes reproduction. The recovery check uses archived inputs, installed dependencies and two verified light fields. It excludes the distribution cache. See proof/recovered.json for output hashes. Earlier historical records remain in place. The 17 prior qualifications stay separately identified in scope.json, including static transport, earlier textile limitations, conversion candidates and approval. BLACKBOX.json records current evidence.

Local review only. No release, commercial rating, photographic parity, uninterrupted 30 FPS, or operator acceptance is asserted. The highest-value next comparisons are foliage and grass shape at eye level and near the ground, more varied board and paver detail, and a physical comparison of coated windows and shadowed rooms under matched sky illumination.
