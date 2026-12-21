import type { ChunkSource, ChunkSourceMetadata, ChunkDataPool } from '../chunk';
import type { ReadSource } from '../io/read';
/**
 * Read an SPZ file's leading 16 header bytes without decoding the file: the v4
 * header is plaintext; for the gzip-wrapped v1-3 container only enough of the
 * compressed prefix is inflated to reach it (usually the first 64KB, more if
 * optional gzip header fields come first).
 *
 * @param source - The SPZ file.
 * @returns The header bytes (fewer than 16 if the file is shorter).
 * @ignore
 */
declare const readSpzHeader: (source: ReadSource) => Promise<Uint8Array>;
/**
 * Read a Niantic Spatial `.spz` file as a lazy, layered {@link ChunkSource}.
 *
 * Pure-JS: gzip (v2/v3) via `DecompressionStream`, ZSTD (v4) via `fzstd` — no
 * WASM, no in-memory size ceiling, identical Node/browser. The decompressed
 * (compact) attribute bytes stay resident; each `read` unpacks only the
 * requested layers for the chunk. Decoding is raw (no coordinate conversion);
 * the source carries a pending `Transform.PLY`. SH degrees 0-4 are supported.
 *
 * @param source - The read source for the `.spz` file.
 * @param pool - Pool whose `chunkSize` sets the gaussians-per-chunk granularity.
 * @returns A lazy source over the file's gaussians.
 * @ignore
 */
declare const readSpz: (source: ReadSource, pool: ChunkDataPool) => Promise<ChunkSource>;
/**
 * Header-only SPZ metadata for `readFileInfo`: the splat count, SH bands and
 * splat model (the antialiased flag) come from the 16-byte header, without
 * decompressing the scene. The payload itself
 * isn't verified (like the SOG `meta.json` peek); `readSpz` checks it on a full read.
 *
 * @param source - The SPZ file.
 * @returns The metadata a `FileInfo` is built from.
 * @ignore
 */
declare const statSpzSource: (source: ReadSource) => Promise<Pick<ChunkSourceMetadata, "numGaussians" | "numLods" | "lodCounts" | "shBands" | "model" | "availableLayers" | "extraColumns">>;
export { readSpz, readSpzHeader, statSpzSource };
