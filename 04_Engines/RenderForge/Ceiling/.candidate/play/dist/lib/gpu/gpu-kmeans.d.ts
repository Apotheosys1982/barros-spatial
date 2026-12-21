import type { GraphicsDevice } from 'playcanvas';
import { StorageBuffer } from 'playcanvas';
/**
 * Whether {@link GpuKmeans.runEmeans} can cluster this many points on the
 * device: the points must fit the resident budget and the labels one storage
 * binding.
 *
 * @param device - GPU device.
 * @param numPoints - Number of points.
 * @param numColumns - Dimensions per point.
 * @returns True when runEmeans accepts the input.
 * @ignore
 */
declare const emeansFits: (device: GraphicsDevice, numPoints: number, numColumns: number) => boolean;
/**
 * Points and weights shuffled once and resident on the GPU, shared by every
 * {@link GpuKmeans.runEmeans} call over the same data (e.g. the palette sizes
 * a colour-error search tries), which then skip the shuffle, the f16 packing
 * and the upload. Free with `destroy`.
 *
 * @ignore
 */
type EmeansPoints = {
    numPoints: number;
    numColumns: number;
    /** shuffled position → original row */
    perm: Uint32Array;
    /** rows per point buffer (each within one storage binding) */
    chunkCap: number;
    pointBufs: StorageBuffer[];
    weightsBuf: StorageBuffer;
    destroy: () => void;
};
/**
 * Shuffle, pack (f16 when the device supports it) and upload points and
 * weights for e-means. The input must pass {@link emeansFits}.
 *
 * @param device - GPU device.
 * @param points - Interleaved points (numPoints × numColumns).
 * @param numPoints - Number of points.
 * @param numColumns - Dimensions per point.
 * @param weights - Per-point weight; default 1.
 * @returns The resident points.
 * @ignore
 */
declare const uploadEmeansPoints: (device: GraphicsDevice, points: Float32Array, numPoints: number, numColumns: number, weights?: Float32Array) => EmeansPoints;
declare class GpuKmeans {
    /**
     * Run the full Lloyd loop on the GPU. `points` is row-major interleaved
     * (numPoints×numColumns), `centroids` (numCentroids×numColumns) provides
     * the seeds and receives the final centroids, `labels` receives the final
     * assignment. Semantics match the CPU loop: iterations × (assign →
     * update), returning the last assign's labels and the post-update
     * centroids. `onIteration` fires as each iteration is submitted.
     * Requires numPoints >= numCentroids (callers early-out otherwise).
     */
    run: (points: Float32Array, numPoints: number, centroids: Float32Array, labels: Uint32Array, iterations: number, onIteration?: () => void) => Promise<void>;
    /**
     * Run e-means on the GPU: same inputs and outputs as `run`,
     * with an epoch budget instead of Lloyd iterations. Points are shuffled
     * once on upload; each epoch walks the shuffled order from a random
     * offset in batches (faiss reshuffles every epoch). Returned labels are
     * the last epoch's assignments and centroids their exact weighted
     * means. `weights` (one per point, default 1) scale each point's pull
     * on its centroid; assignment stays plain nearest-centroid. `onEpoch`
     * fires as each epoch is submitted. All points stay resident on the
     * GPU, so the input must pass {@link emeansFits}. `resident` (from
     * {@link uploadEmeansPoints} over the same points and weights) skips the
     * shuffle and upload; it stays owned by the caller.
     */
    runEmeans: (points: Float32Array, numPoints: number, centroids: Float32Array, labels: Uint32Array, epochs: number, onEpoch?: () => void, weights?: Float32Array, resident?: EmeansPoints) => Promise<void>;
    destroy: () => void;
    constructor(device: GraphicsDevice, numColumns: number, numCentroids: number);
}
export { GpuKmeans, emeansFits, uploadEmeansPoints, type EmeansPoints };
