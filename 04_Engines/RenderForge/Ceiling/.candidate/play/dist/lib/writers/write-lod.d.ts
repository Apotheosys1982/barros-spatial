import type { ChunkSource } from '../chunk';
import type { FileSystem } from '../io/write';
import type { DeviceCreator } from '../types';
import type { SogBlindTexture } from '../utils/sog-blind';
import type { SogVersion } from './write-sog.js';
/**
 * The only per-gaussian column held resident for the partition: positions.
 * Everything else (rotation/scale for bounds, color/SH for encoding) is gathered
 * from the source on demand, so resident scales as ~12 B/gaussian regardless of
 * SH degree — the point of the streaming LOD writer for very large scenes.
 */
type SlimColumns = {
    x: Float32Array;
    y: Float32Array;
    z: Float32Array;
};
/**
 * Overlay a per-unit gathered source so position-layer reads are answered from
 * the resident slim columns (`flat[outputRow]` is the flat analysis index)
 * instead of re-reading the file — the LOD writer already holds every position
 * in memory, so the SOG writer's position phase costs no I/O. Requests carrying
 * other layers forward to `parent` with the position request stripped; requests
 * without a position layer pass through untouched.
 *
 * @param parent - The gathered unit source to overlay.
 * @param slim - The resident position columns, indexed by flat analysis index.
 * @param flat - Flat analysis index of each unit output row.
 * @returns The overlaid source.
 */
declare const positionsFromSlim: (parent: ChunkSource, slim: SlimColumns, flat: Uint32Array) => ChunkSource;
type WriteLodSourceOptions = {
    filename: string;
    /**
     * The scene as a structural multi-LOD source: LOD `i` is output detail level
     * `i`. Streamed SOG/lcc/lcc2 expose this intrinsically; multi-PLY `--tag-lod` inputs are stacked
     * by tag via {@link stackLods}. No per-gaussian lod tag — LOD is structural.
     */
    mainSource: ChunkSource;
    envSource: ChunkSource | null;
    iterations: number;
    /** SH palette colour error target in 8-bit levels, per unit (see {@link WriteSogSourceOptions}). */
    colorError?: number;
    /** Lossless WebP compression effort, 0–9. Omit to use the default WebP encoder. */
    webpEffort?: number;
    /** Supplies the GPU that SOG encoding uses. */
    createDevice?: DeviceCreator;
    /** SOG version of every unit and the environment. Default 3. */
    sogVersion?: SogVersion;
    /** Per-gaussian blind data carried into every unit (v3 only). */
    sogBlind?: SogBlindTexture[];
    /**
     * Application-defined JSON for lod-meta.json's `extras` (as in glTF). Undefined writes
     * the main source's extras, if any; null writes none. Units never carry extras. Written
     * only with SOG v3 units.
     */
    extras?: unknown;
    chunkCount: number;
    chunkExtent: number;
    /**
     * Gaussians, in thousands, below which a node is not split for exceeding
     * `chunkExtent`. Default 8. A leaf is the unit of streaming, culling and LOD
     * choice, and costs the same to stream, evaluate and describe whether it holds
     * eighty gaussians or eight thousand; without a floor a wide sparse region —
     * sky, floaters, distant background — is cut down to the extent limit
     * regardless of content, into tens of thousands of near-empty leaves that
     * inflate the manifest and the runtime's per-node work while carrying nothing
     * the allocator would not buy whole anyway. Dense regions never reach the
     * floor, so their leaves are unchanged.
     */
    chunkMin?: number;
    /**
     * Gaussians, in thousands, per file unit for each structural level, finest first;
     * the last value repeats for coarser levels. Defaults to `chunkCount` for every
     * level. Only the packing of leaves into files changes; leaves are split by
     * `chunkCount` as before.
     */
    fileCounts?: number[];
};
/**
 * Writes Gaussian splat data to multi-LOD format with spatial chunking. The main
 * source's pending coordinate-space transform is baked to PLY space up front, so
 * the spatial tree/bounds and the SOG payloads share one coordinate space.
 *
 * Creates a hierarchical structure with multiple LOD levels, each stored in
 * separate SOG files, plus a binary-tree spatial index for view-dependent
 * loading. The partition / per-leaf bounds / lod binning run over flat analysis
 * columns extracted from `mainSource`; each unit's gaussians are gathered lazily
 * from `mainSource` via {@link permuteSource} and encoded chunk-native.
 *
 * @param options - Options including filename, sources, and chunking parameters.
 * @param fs - File system for writing output files.
 * @ignore
 */
declare const writeLodSource: (options: WriteLodSourceOptions, fs: FileSystem) => Promise<void>;
export { positionsFromSlim, writeLodSource, type WriteLodSourceOptions };
