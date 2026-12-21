/**
 * Order-preserving compaction of the quad rasterizer's survivors. The
 * projector writes a depth key for every gaussian at its global index (the
 * sentinel `0xFFFFFFFF` for those it dropped); these passes pack the live
 * keys, with their global indices as the sort payload, into slots in global
 * index order. A stable sort over them then breaks depth ties by index, as
 * the tile rasterizer's sort over every gaussian does, and the result is
 * the same on every run (the projector's per-thread atomics made it depend
 * on scheduling).
 *
 * Three passes over blocks of `COMPACT_BLOCK` gaussians: count the live
 * keys per block, scan the block counts into offsets (one workgroup), then
 * write each live key at its block's offset plus its rank in the block.
 */
/** Gaussians per compaction block: one per thread of a workgroup. */
declare const COMPACT_BLOCK = 256;
/**
 * Live keys per block. Bindings: 0 uniforms; 1 keys (read); 2 blockOffsets
 * (read_write), one count per block.
 *
 * @returns WGSL source.
 */
declare const quadCountWgsl: () => string;
/**
 * Exclusive scan of the block counts into block offsets, in place, by one
 * workgroup; the total goes to `total[0]`. Bindings: 0 uniforms;
 * 1 blockOffsets (read_write); 2 total (read_write).
 *
 * @returns WGSL source.
 */
declare const quadScanWgsl: () => string;
/**
 * Writes each live key and its global index at its block offset plus its
 * rank among the block's live keys. Bindings: 0 uniforms; 1 keys (read);
 * 2 blockOffsets (read); 3 compactKeys (read_write); 4 compactIndices
 * (read_write).
 *
 * @returns WGSL source.
 */
declare const quadCompactWgsl: () => string;
export { COMPACT_BLOCK, quadCountWgsl, quadScanWgsl, quadCompactWgsl };
