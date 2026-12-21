# RF-CORE-010 · Independent visual review

**Keep the near-field mirror and assembly improvements. Lighting fidelity remains unqualified.** I reviewed saved images from build `bfe60ba73f81` against Solace and the room studies. I made no new captures or adjustments.

| Holdout | Center mean luma, real-time / path | Whole-frame luma MAE, 32×18 / native | Linear RGB MAE | Observation |
|---|---:|---:|---:|---|
| A | 106 / 80 | 20.4 / 26.7 | 0.073 | Real-time fill lifts the recessed entry and soffit. The mirror through the bedroom window reads as a flat disk beyond the 4.6 m planar cutoff. |
| B | 66 / 53 | 16.0 / 21.7 | 0.042 | Sun patches align. The rug and sofa are lighter in real time. Black slivers across the hillside persist in both path checkpoints. Check the exported background through glass. |
| C | 146 / 171 | 20.5 / 30.4 | 0.194 | Reflected jamb and globe align. The path result is much brighter in the lower left, averaging 156 versus 105 in the corner cell. |

At 49 samples per pixel, all three independent batch comparisons pass at 32×18 and fail at native resolution. Coarse seed differences of 0.95–1.76 luma levels are well below the gaps between renderers. Fine detail remains uncertain. The opposite brightness errors rule out a single exposure correction.

**Mirror and motion.** The doorway shifts left in the angled view. Off axis, the globe and leaves enter at the left rim and the jamb moves right. The blurred controls lose that depth. The diagnostic passes disable planar reflection and force opaque glass. The nine flight thumbnails cover the lounge only. All 72 transitions cleared the motion test (peak 0.0283 against 0.12), leaving the mirror handoff untested.

**Art direction.** Separate vanity slats, drawer reveals and quilt drape improve the close views. The street silhouette barely changes. The brighter living room separates the upholstery from the wall but weakens cushion contact. Courtyard’s kitchen arrival fills the frame with cabinet fronts and tile, losing room context.

**Next pass.** On development views, isolate sky and practical lighting separately, check reflected landmarks across the cutoff, and pull the kitchen arrival back to show the counter and circulation. Preserve the holdouts.

**Images inspected** — blind A/B/C and lounge pairs, B at 24, blind flight, finish/weave/millwork crop pairs, all 21 pass PNGs, Solace and V2 bath/living/street/bedroom, all nine Courtyard JPEGs and room studies vanity/cabinet/quilt/hero.
