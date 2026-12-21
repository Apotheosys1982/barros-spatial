/** Quads per draw instance: one instance per splat costs too much per-instance overhead. */
declare const QUADS_PER_INSTANCE = 128;
/**
 * WGSL for the rasterizer's draw: one quad per surviving gaussian (three for
 * equirect, see below), in the order `order` lists their global indices,
 * front to back. The quad spans the footprint's ellipse at `SIGMA_CUTOFF`,
 * its axes derived from the inverse covariance; the fragment stage evaluates
 * the gaussian at the pixel centre from its offset and the inverse
 * covariance, with the profile's floor at the cut-off, the over-unity core,
 * the opacity cap and the minimum alpha, and outputs premultiplied colour.
 * The pipeline blends it front to back into the transmittance form the
 * finalize and accumulate passes read: rgb += src × T, T ×= 1 − alpha.
 *
 * The target holds the active group; `origin` places it in the image.
 *
 * Equirect footprints wrap across the ±180° seam: each gaussian draws
 * copies shifted by ±image width, and a pixel keeps only the copy nearest
 * it (its offset wrapped into ±width / 2), so every pixel evaluates a
 * gaussian once against its nearest copy.
 *
 * Raw WGSL (the engine's preprocessor needs an application's program
 * library): group 0 holds the constants, the cache, the order and the
 * survivor count. The draw is indirect, its instance count written on the
 * GPU from the survivor count (see `quadArgsWgsl`), and the vertex stage
 * drops the quads past it in the last instance.
 *
 * @param equirect - Draw the seam copies.
 * @returns WGSL source with `vertexMain` and `fragmentMain`.
 */
declare const quadDrawWgsl: (equirect: boolean) => string;
/**
 * Turns the survivor count into the pass's GPU-driven arguments, so a pass
 * never waits on a readback: the indexed draw's instance count, and the
 * workgroup counts of the survivor sort's indirect dispatch slots. The slot
 * layout is `ComputeRadixSort#prepareIndirect`'s: `[slotCount, g0, g1, g2]`,
 * each slot three u32 workgroup counts. Bindings: 0 uniforms (`ArgsUniforms`);
 * 1 survivors (read); 2 indirectDrawArgs; 3 indirectDispatchArgs.
 *
 * @returns WGSL source.
 */
declare const quadArgsWgsl: () => string;
export { quadArgsWgsl, quadDrawWgsl, QUADS_PER_INSTANCE };
