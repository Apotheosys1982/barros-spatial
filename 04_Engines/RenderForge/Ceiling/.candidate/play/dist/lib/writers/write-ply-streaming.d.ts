import type { ChunkSource, ChunkDataPool } from '../chunk';
import type { FileSystem } from '../io/write';
type WritePlyStreamingOptions = {
    filename: string;
    /**
     * Always write the standard `opacity` logit, clamping opacity above 1, even when the
     * source may exceed 1 (which otherwise writes `opacity_linear`). For tools that don't
     * read `opacity_linear`. Default false.
     */
    logitOpacity?: boolean;
    /**
     * Write the column layout of the original 3DGS (INRIA) training code: `x y z`, zero
     * `nx ny nz` normals, `f_dc_*` and `f_rest_*`, `opacity`, `scale_*`, then `rot_*`.
     * Strict importers (e.g. PostShot, Octane) only recognize gaussians in this layout.
     * Implies `logitOpacity`. Default false.
     */
    inriaLayout?: boolean;
};
/**
 * Stream a {@link ChunkSource} out to a binary little-endian PLY file.
 *
 * The source's pending `meta.transform` is baked into `Transform.PLY` space via
 * the shared {@link bakeTransform} op (the streaming analog of `convertToSpace`)
 * — this writer contains no transform logic of its own. It then reads the baked
 * source chunk-by-chunk (reusing pooled buffers) and writes interleaved records
 * in the canonical layer order (position, geometric, color, then `other`
 * extras). Peak working set is one set of layer buffers, independent of scene
 * size.
 *
 * Opacity is written as one property: `opacity_linear` (true opacity, which may
 * exceed 1) when the source's `opacityAboveOne` says it may, else the standard
 * `opacity` logit (see `opacityToLogit`).
 *
 * @param source - The source to write.
 * @param pool - Chunk-data pool for the temporary read buffers; its `chunkSize` must match the source's.
 * @param options - Output options (filename).
 * @param fs - File system to write through.
 */
declare const writePlyStreaming: (source: ChunkSource, pool: ChunkDataPool, options: WritePlyStreamingOptions, fs: FileSystem) => Promise<void>;
export { writePlyStreaming };
