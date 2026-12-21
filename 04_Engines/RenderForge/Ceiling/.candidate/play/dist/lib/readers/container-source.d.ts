import type { ChunkDataPool, ChunkSource, ChunkSourceMetadata, ExtraColumn } from '../chunk';
import type { SplatModel } from '../splat-model';
import type { Transform } from '../utils';
/**
 * One contiguous run of gaussians within a LOD, backed by a sub-file that is
 * decoded lazily. `decode` must return a single-LOD `ChunkSource` of exactly
 * `count` gaussians, chunked at the same `chunkSize` as the pool passed to
 * {@link containerSource} (e.g. `readSpz(subFile, pool)`).
 */
type ContainerSegment = {
    count: number;
    decode: () => Promise<ChunkSource>;
};
/**
 * Present a container of lazily-decoded sub-files (Streamed SOG / LCC / LCC2:
 * many SOG/SPZ chunk files, LOD-grouped) as one **multi-LOD `ChunkSource`**, without ever
 * holding the whole scene resident.
 *
 * Each LOD's segments are stitched with {@link concatSource} (the proven
 * block-copy); a static-meta proxy stands in for each segment so concat can
 * compute layout up front, and the sub-file is decoded — and LRU-cached — only
 * when a `read` actually touches it. Reading chunks in order decodes each
 * sub-file once; the cache bounds resident decoded sub-files to `cacheSize`.
 * Random-access gather works the same way (every sub-source serves gather via
 * `read`), so the container can serve the LOD writer's per-unit gather.
 *
 * All sub-files must share a layout (SH bands / layers / extras / transform);
 * the layout is taken from the first segment and a band mismatch throws (callers
 * needing heterogeneous bands must fall back to the eager `DataTable` path).
 *
 * @param segmentsByLod - Segments per output LOD, in output (file) order.
 * @param pool - Pool for the concat block-copy temporaries; `chunkSize` must match the segments'.
 * @param opts - Tuning options.
 * @param opts.cacheSize - Max resident decoded sub-files (default 3, min 2 so a chunk straddling two segments can be served).
 * @param opts.transform - Override the reported pending transform (sub-files decode to their own space; e.g. LCC2 relabels to `LCC2_TRANSFORM`). The sub-file data is unchanged — this only sets `meta.transform`.
 * @param opts.model - Override the reported splat model (e.g. the one a `lod-meta.json` records for all its files). Only sets `meta.model`.
 * @param opts.opacityAboveOne - Some unit may hold opacity above 1 (see {@link summarizeUnits}); sets `meta.opacityAboveOne`.
 * @param opts.extraColumns - The extra columns of every unit combined (see {@link summarizeUnits}), so their SOG blind origins cover the whole container; used when the names and types match the first unit's.
 * @returns A lazy multi-LOD source over the container.
 */
declare const containerSource: (segmentsByLod: ContainerSegment[][], pool: ChunkDataPool, opts?: {
    cacheSize?: number;
    transform?: Transform;
    model?: SplatModel;
    opacityAboveOne?: boolean;
    extraColumns?: readonly ExtraColumn[];
}) => Promise<ChunkSource>;
/** What a header-only peek of one container unit reports. */
type UnitSummary = Partial<Pick<ChunkSourceMetadata, 'opacityAboveOne' | 'extraColumns'>>;
/**
 * Summarize a container's units by a header-only `peek` of each, 16 at a
 * time: whether any may hold opacity above 1, and their extra columns with
 * the SOG blind origins combined (see {@link combineBlindOrigins}), so a
 * range or encoding covers every unit's values. The container must describe
 * every unit, but only the first is decoded up front. Units must carry the
 * same extra columns in the same order, since each fills the first's layout.
 *
 * @param units - The units to summarize.
 * @param peek - Reports one unit's summary, or null when it has none to give.
 * @returns The container's summary.
 * @throws When units carry different extra columns.
 */
declare const summarizeUnits: <T>(units: readonly T[], peek: (unit: T) => Promise<UnitSummary | null>) => Promise<UnitSummary>;
export { containerSource, summarizeUnits, type ContainerSegment };
