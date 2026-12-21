import type { ChunkDataPool, ChunkSource } from '../chunk';
import type { DataTable } from '../data-table';
import type { FileSystem } from '../io/write';
import type { PaletteProbe } from '../spatial';
import type { SplatModel } from '../splat-model';
import type { DeviceCreator } from '../types';
import type { SogBlindEncoding, SogBlindTexture } from '../utils/sog-blind';
import { runQuantize1dColumns } from '../workers';
type SogLayers = {
    /** Interleaved xyz, for the Morton sort and the means textures. */
    position: Float32Array;
    /** One column per `GEOMETRIC_COLS` entry, for quantize1d and the quaternion pack. */
    geometric: Float32Array[];
    /** `f_dc_0..2` columns, for quantize1d. */
    colorDc: Float32Array[];
    /** Interleaved `f_rest_*`, for k-means (empty at 0 bands). */
    shRest: Float32Array;
    /** The requested blind-data columns, in request order (f64 holds uint32 and float32 values exactly). */
    blind: Float64Array[];
};
type WriteSogSourceOptions = {
    filename: string;
    bundle: boolean;
    iterations: number;
    /**
     * SH palette size target: the visibility-weighted, view-averaged colour error (8-bit levels) the
     * palette may add; the smallest palette meeting it is written (see {@link kmeansToColorError}).
     * Default {@link DEFAULT_SH_COLOR_ERROR}. Unused when `paletteSize` is set, without a GPU, or when the
     * scene's SH data exceeds the GPU budget of the search (2GB; about 12M gaussians at SH3 without f16).
     */
    colorError?: number;
    /** Lossless WebP compression effort, 0–9. Omit to use the default WebP encoder. */
    webpEffort?: number;
    createDevice?: DeviceCreator;
    logging?: 'own' | 'flat' | 'silent';
    indices?: Uint32Array;
    /**
     * SOG format version to write. Default 3. Version 2 is for viewers that
     * predate v3: it cannot carry opacity above 1, blind data or a 4th SH band,
     * and drops them with a warning.
     */
    version?: SogVersion;
    /**
     * Per-gaussian blind data (v3 only): source columns packed into blind
     * textures, one entry per texture. Each texture's fields fill its 4 bytes
     * (R, G, B, A) in order; see {@link SogBlindEncoding} for the encodings.
     * Undefined stores the columns the source read from SOG blind data as
     * they were stored; an empty list stores none.
     */
    blind?: SogBlindTexture[];
    /**
     * Application-defined JSON for meta.json's `extras` (as in glTF). Undefined
     * writes the source's extras, if any; null writes none. v3 only.
     */
    extras?: unknown;
    /**
     * Producer comments for meta.json's `comments` (e.g. a PLY's header comments).
     * Undefined writes the source's comments, if any; null writes none. v3 only.
     */
    comments?: readonly string[] | null;
    /**
     * Fixed SH palette entries (Lloyd k-means, `iterations` rounds). Above 65536 needs v3 (24-bit
     * labels), up to {@link MAX_SH_PALETTE}. Default: sized by `colorError`, or where that can't run the
     * gaussian count rounded down to a power of 2, at most 65536.
     */
    paletteSize?: number;
};
/** SOG format version. */
type SogVersion = 2 | 3;
/**
 * Per-gaussian weight of the SH palette clustering and its colour error: how much a gaussian's colour
 * shows, approximated as min(opacity, 1) × (area of its two largest axes)^0.25, normalized to mean 1.
 * The damped area keeps huge background splats from dominating (as {@link SCALE_IMPORTANCE} does for
 * the scale codebook). Measured on 11 scenes: +0.2-2.3 dB rendered at equal palette size over
 * unweighted, up to +5.5 dB on objects; area^0.5 helps indoors but hurts outdoor scenes.
 *
 * @param opacity - Linear opacity per gaussian.
 * @param s0 - Log scale, axis 0.
 * @param s1 - Log scale, axis 1.
 * @param s2 - Log scale, axis 2.
 * @returns One weight per gaussian.
 */
declare const shPaletteWeights: (opacity: Float32Array, s0: Float32Array, s1: Float32Array, s2: Float32Array) => Float32Array;
type ResolvedBlindTexture = {
    fields: {
        name: string;
        encoding: SogBlindEncoding;
        offset: number;
        range: [number, number] | undefined;
        values: Float64Array;
    }[];
    bytes: number;
};
type Clustering = {
    centroids: Float32Array;
    labels: Uint32Array;
    probes?: PaletteProbe[];
};
type SogWriteState = {
    version: SogVersion;
    numRows: number;
    shBands: number;
    model: SplatModel;
    width: number;
    height: number;
    layers: SogLayers;
    iterations: number;
    restCount: number;
    /** Fixed palette size, or null when sized by `colorError`. */
    paletteSize: number | null;
    colorError: number;
    scalesQuant: ReturnType<typeof runQuantize1dColumns>;
    colorsQuant: ReturnType<typeof runQuantize1dColumns>;
    shCluster: Promise<Clustering> | null;
    /** v3 only: blind textures to write, with resolved encodings and offsets. */
    blind: ResolvedBlindTexture[];
    /** meta.json `extras`, or undefined for none. */
    extras: unknown;
    /** meta.json `comments`, or undefined for none. */
    comments: readonly string[] | undefined;
    progress: {
        done: number;
        report: ((done: number) => void) | null;
    };
};
/**
 * First phase of a SOG write: validate, gather the source and start the
 * worker-side and GPU jobs (scale and color quantization, SH k-means). Emits
 * no log output and opens no output files, so a caller can start the next
 * write while a previous one is still finishing (see the LOD writer).
 *
 * @param source - The source to encode (its pending transform is baked to PLY space).
 * @param pool - Pool for the temporary per-chunk read buffers.
 * @param options - Output options.
 * @returns The state to hand to {@link finishSogWrite}.
 * @ignore
 */
declare const startSogWrite: (source: ChunkSource, pool: ChunkDataPool, options: Pick<WriteSogSourceOptions, "iterations" | "colorError" | "createDevice" | "indices" | "version" | "blind" | "extras" | "comments" | "paletteSize">) => Promise<SogWriteState>;
/**
 * Second phase of a SOG write: pack and encode the textures, await the jobs
 * started by {@link startSogWrite} and write the output files and meta.json.
 * All of the write's log output happens here.
 *
 * @param state - The state returned by {@link startSogWrite}.
 * @param options - Output options (the same `indices` passed to the start phase).
 * @param fs - File system to write through.
 * @ignore
 */
declare const finishSogWrite: (state: SogWriteState, options: Pick<WriteSogSourceOptions, "filename" | "bundle" | "webpEffort" | "logging" | "indices">, fs: FileSystem) => Promise<void>;
/**
 * Native SOG writer: encodes a {@link ChunkSource} to the PlayCanvas SOG format.
 *
 * The source is gathered once, every layer in one read per chunk, so an
 * interleaved file input is scanned a single time. The gathered scene stays
 * resident for the duration of the write — position, geometric and color
 * together — which is the right trade for single SOG output (bounded by the
 * ~1-2M gaussian practical ceiling below; larger scenes go through the LOD
 * writer as many small units).
 *
 * The texture pipelines are independent, so the worker-side jobs (scale and
 * color quantization, then SH k-means) are started before the main thread does
 * its own Morton sort and texel packing, and WebP encodes are queued as each
 * texture is ready. The pool is busy from the outset and the wall-clock is the
 * longest pipeline rather than the sum.
 *
 * Output is equivalent to the legacy DataTable `writeSog` (same Morton order,
 * quantization/clustering, texel encoding), and byte-identical for the per-file
 * (non-bundled) outputs. Everything works on raw typed-array columns / interleaved
 * buffers (no DataTable): `runQuantize1dColumns` / `kmeansInterleaved` /
 * `runEncodeWebp` consume the gathered layers directly.
 *
 * @param source - The source to encode (its pending transform is baked to PLY space).
 * @param pool - Pool for the temporary per-chunk read buffers.
 * @param options - Output options.
 * @param fs - File system to write through.
 * @ignore
 */
declare const writeSogSource: (source: ChunkSource, pool: ChunkDataPool, options: WriteSogSourceOptions, fs: FileSystem) => Promise<void>;
type WriteSogOptions = WriteSogSourceOptions & {
    dataTable: DataTable;
    model?: SplatModel;
};
/**
 * DataTable-input adapter over {@link writeSogSource}, for callers that still
 * hold a whole-scene DataTable (the legacy writers/tests). Wraps the table as a
 * resident {@link ChunkSource} via the migration shim and encodes it through the
 * same path. The chunk-native `writeSogSource` is preferred for new code.
 *
 * @param options - Output options plus the `dataTable` to encode.
 * @param fs - File system to write through.
 * @ignore
 */
declare const writeSog: (options: WriteSogOptions, fs: FileSystem) => Promise<void>;
export { finishSogWrite, shPaletteWeights, startSogWrite, writeSog, writeSogSource };
export type { SogVersion };
