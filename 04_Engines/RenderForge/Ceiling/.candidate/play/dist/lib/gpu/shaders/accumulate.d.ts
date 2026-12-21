/** Error histogram bins per output level (LSB of the 8-bit output). */
declare const ERROR_BINS_PER_LSB = 4;
/** Error histogram bins; the last one also counts every larger error. */
declare const ERROR_BINS = 128;
/**
 * Integrates aperture and shutter samples in premultiplied linear light.
 * Each sample reconstructs the splats' gamma-space colours, converts them
 * to linear and adds them into one of two accumulators: the
 * `sampleTarget` uniform picks A or B, and an accumulator that holds no
 * samples yet (`countA` / `countB` of 0) is overwritten instead of added
 * to, so nothing needs clearing between frames. A fixed sample count uses
 * A only; adaptive sampling alternates two independent sample streams so
 * their disagreement estimates the frame's error (see `errorEstimateWgsl`).
 *
 * @returns WGSL source for the accumulate compute shader.
 */
declare const accumulateWgsl: () => string;
/**
 * Packs the mean of every accumulated sample, A's `countA` and B's
 * `countB`, to RGBA8: the linear premultiplied mean is encoded once, so
 * highlights above one between samples survive and the frame quantizes
 * once.
 *
 * @returns WGSL source for the resolve compute shader.
 */
declare const resolveWgsl: () => string;
/**
 * Histograms the estimated per-pixel error of an adaptive frame. A and B
 * hold two independent sample streams of the same frame; each pixel's
 * error estimate is half the largest difference between their means over
 * the output channels, measured as the output would show it (sRGB-encoded,
 * premultiplied by alpha) in 8-bit levels. Pixels outside the image are
 * skipped. Bin `k` counts errors in `[k, k + 1) / ERROR_BINS_PER_LSB`
 * levels; the last bin also counts every larger error.
 *
 * @returns WGSL source for the error-estimate compute shader.
 */
declare const errorEstimateWgsl: () => string;
export { accumulateWgsl, resolveWgsl, errorEstimateWgsl, ERROR_BINS, ERROR_BINS_PER_LSB };
