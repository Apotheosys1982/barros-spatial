import { RadixSortScratch } from '../spatial/radix-sort';
import type { CameraBasis, Projection } from './camera';
/**
 * Reusable scratch for `sortCandidatesByDepth`. Bundles the parallel-keys
 * Float32 depth buffer with the shared `RadixSortScratch`. One instance is
 * created per render in the orchestrator and reused across every group's
 * sort to avoid allocating multi-MB typed arrays on every call. Buffers
 * grow on demand and never shrink.
 */
declare class SortScratch {
    /** Float32 depths in candidate order; parallel to the indices being sorted. */
    depth: Float32Array;
    /** Shared radix-sort working buffers. */
    radix: RadixSortScratch;
    constructor();
    ensure(count: number): void;
}
/**
 * Sort `candidateIndices[0..count)` by view depth ascending
 * (front-to-back) so splats are streamed in correct blend
 * order. Mutates `candidateIndices` in place.
 *
 * Depth metric depends on the projection. Pinhole and ortho use
 * `forward · (pos − eye)` (camera-space z). Equirect uses radial
 * distance `‖pos − eye‖` — the natural front-to-back ordering for a
 * spherical projection, since "in front of" is defined per direction
 * rather than per camera-z plane. Delegates the actual sort to the
 * shared `radixSortIndicesByFloat`, providing depths as the parallel
 * Float32 keys.
 *
 * @param cols - Position columns (`x`, `y`, `z`).
 * @param candidateIndices - Indices into the scene rows (mutated).
 * @param count - Number of valid entries.
 * @param camera - Camera basis (forward used for pinhole, eye for both).
 * @param projection - Projection mode; selects the depth metric.
 * @param scratch - Reusable scratch buffers, grown on demand.
 */
declare const sortCandidatesByDepth: (cols: {
    x: Float32Array;
    y: Float32Array;
    z: Float32Array;
}, candidateIndices: Uint32Array, count: number, camera: CameraBasis, projection: Projection, scratch: SortScratch) => void;
export { sortCandidatesByDepth, SortScratch };
