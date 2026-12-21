import type { GraphicsDevice } from 'playcanvas';
/**
 * k-means over row-major interleaved points (a numRows×numColumns Float32Array).
 * Returns interleaved centroids (k×numColumns) and per-point labels.
 *
 * @param points - Interleaved point data.
 * @param numRows - Number of points.
 * @param numColumns - Dimensions per point.
 * @param k - Number of clusters.
 * @param iterations - Lloyd iterations to run.
 * @param device - Optional GPU device; falls back to a CPU kd-tree assign.
 * @param onIteration - Optional callback fired per iteration (progress). No
 * logging happens here, so a clustering can run while another scope is open.
 * @returns Interleaved `centroids` (k×numColumns) and `labels`.
 * @ignore
 */
declare const kmeansInterleaved: (points: Float32Array, numRows: number, numColumns: number, k: number, iterations: number, device?: GraphicsDevice, onIteration?: () => void) => Promise<{
    centroids: Float32Array;
    labels: Uint32Array;
}>;
declare const COLOR_SEARCH_MAX_PROBES = 6;
/**
 * Weighted, view-averaged RMS colour error per channel, in 8-bit levels, of
 * replacing each point's SH rest coefficients with its palette entry. The
 * real SH basis is orthonormal, so the squared colour error of one channel
 * averaged over view directions is the sum of its squared coefficient errors
 * over 4π. Points are interleaved with numColumns = 3 × coefficients per channel.
 *
 * @param points - Interleaved SH rest coefficients.
 * @param numRows - Number of points.
 * @param numColumns - Coefficients per point.
 * @param centroids - Interleaved palette.
 * @param labels - Palette entry per point.
 * @param weights - Per-point weight.
 * @returns RMS colour error in 8-bit levels.
 * @ignore
 */
declare const shColorError: (points: Float32Array, numRows: number, numColumns: number, centroids: Float32Array, labels: Uint32Array, weights: Float32Array) => number;
type PaletteProbe = {
    k: number;
    error: number;
};
/**
 * Size an SH palette from a colour-error target with GPU e-means (weighted),
 * keeping the smallest palette found whose weighted colour error
 * ({@link shColorError}) is at most `target`. A 4096-entry palette is clustered
 * first. If it misses the target, the palette grows: the entries with the most
 * error are split and the palette refined warm, by steps sized from the log-log
 * slope of error against size, until it meets the target. If it meets it, smaller
 * sizes are clustered afresh, stepping by the measured slope (damped) and
 * interpolating between a size that meets the target and one that doesn't. The
 * points are uploaded once for all of it. When no size up to `maxK` meets the
 * target, the `maxK` palette is returned. A palette of every point (maxK ≥
 * numRows) is exact.
 *
 * @param points - Interleaved SH rest coefficients (numRows × numColumns).
 * @param numRows - Number of points.
 * @param numColumns - Coefficients per point.
 * @param weights - Per-point weight, both for the clustering and the error.
 * @param target - Colour error target in 8-bit levels.
 * @param maxK - Largest palette allowed.
 * @param device - GPU device.
 * @param onProbe - Optional callback fired after each palette size is tried (at most
 *   {@link COLOR_SEARCH_MAX_PROBES} times, for a progress bar).
 * @returns The palette, labels, and every size tried with its error.
 * @ignore
 */
declare const kmeansToColorError: (points: Float32Array, numRows: number, numColumns: number, weights: Float32Array, target: number, maxK: number, device: GraphicsDevice, onProbe?: () => void) => Promise<{
    centroids: Float32Array;
    labels: Uint32Array;
    probes: PaletteProbe[];
}>;
/**
 * Whether {@link kmeansToColorError} can run on this input: its e-means
 * keeps every point resident on the GPU.
 *
 * @param device - GPU device.
 * @param numRows - Number of points.
 * @param numColumns - Coefficients per point.
 * @returns True when the colour-error search fits the device.
 * @ignore
 */
declare const colorErrorSearchFits: (device: GraphicsDevice, numRows: number, numColumns: number) => boolean;
export { kmeansInterleaved, kmeansToColorError, colorErrorSearchFits, shColorError, COLOR_SEARCH_MAX_PROBES, type PaletteProbe };
