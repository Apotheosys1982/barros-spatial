/**
 * Words per cache record: centre x, y | inverse covariance A, B, C |
 * bounding radius | core | opacity | r, g, b.
 */
declare const QUAD_CACHE_WORDS = 11;
/**
 * WGSL source for the rasterizer's projector: dispatched once per input part
 * (or streamed range) over its gaussians. Reads each through the input
 * contract (see `gaussian-input.ts`), evaluates its view-dependent colour,
 * computes the 2D covariance with the projection's Jacobian, the screen
 * filter, the over-unity core, the optional defocus dilation and the size
 * clamp, and culls it against the active group. Every gaussian writes its
 * depth key at its global index (`partBase + j`), the sentinel `0xFFFFFFFF`
 * if dropped; a survivor also writes its cache record there. The
 * compaction passes then pack the live keys in index order for the sort
 * (see `quad-compact.ts`).
 *
 * Keys sort front to back: camera-space depth for pinhole and ortho, the
 * squared distance for equirect, with the depth-key pass's expressions.
 *
 * Bindings: 0 uniforms; 1 cache (read_write u32); 2 keys (read_write); the
 * input's from 3.
 *
 * @param inputWgsl - The input's WGSL, its bindings starting at binding 3.
 * @param aaFilterCov - Screen-space filter of antialiased gaussians, in pixels².
 * @returns WGSL source.
 */
declare const quadProjectWgsl: (inputWgsl: string, aaFilterCov: number) => string;
export { QUAD_CACHE_WORDS, quadProjectWgsl };
