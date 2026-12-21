import type { GraphicsDevice } from 'playcanvas';
import type { ChunkData, ChunkDataPool, ChunkSource, SHBands } from '../chunk';
import type { CameraBasis, Projection } from '../render/camera';
import type { GaussianInput, GaussianInputPart } from './gaussian-input';
/**
 * Thrown by the upload methods when the device reports out-of-memory for
 * the scene's buffers. Callers fall back to a tier that holds less on the
 * GPU.
 */
declare class ResidentUploadError extends Error {
    constructor(message: string);
}
/**
 * Fixed per-scene configuration of a {@link GpuSceneRasterizer}.
 */
type SceneRasterizerOptions = {
    /**
     * Number of SH bands above DC (0–4) of the rasterizer's own layer input:
     * selects its SH shader variant and sizes the colour layer. Ignored with
     * `input`, whose code evaluates its own colour.
     */
    numSHBands: SHBands;
    /** Camera projection; fixed per instance (specialises the shaders). */
    projection: Projection;
    /** Output image size in pixels. */
    imageWidth: number;
    imageHeight: number;
    /**
     * Largest group (sub-frame) in tiles of `TILE_SIZE` pixels. Images beyond
     * it render as a grid of groups, each projected and drawn on its own; the
     * colour target and the running-state buffers are sized to this.
     */
    groupTilesX: number;
    groupTilesY: number;
    /** Clamp frame-filling splats to the image (see `SIZE_CLAMP_FRAC`); default true. */
    sizeClamp?: boolean;
    /** Draw opacity above 1 as 1 (no over-unity profile). Default false. */
    clampOpacity?: boolean;
    /**
     * The layer input's scene was trained with anti-aliasing: filter each
     * splat with `antiAliasFilterSize` instead of the dilation and scale its
     * opacity by `sqrt(det Σ / det(Σ + filter))` so it draws the unfiltered
     * mass, as the engine does for antialiased resources. Default false. An
     * external `input` flags this per gaussian instead.
     */
    aaCompensation?: boolean;
    /** The filter of anti-aliased gaussians, in pixels². Default `AA_FILTER_COV` (0.1). */
    antiAliasFilterSize?: number;
    /**
     * Order splats by distance from the camera rather than depth along its
     * forward axis (pinhole and ortho; equirect always orders by distance).
     * Default false.
     */
    radialSort?: boolean;
    /**
     * Read the gaussians from caller-owned GPU resources (see
     * {@link GaussianInput}) instead of the source layers the upload methods
     * fill. The parts are supplied later, by `useInput`.
     */
    input?: Pick<GaussianInput, 'wgsl' | 'bindings'>;
    /** RGBA background, each channel in [0, 1]. */
    bgR: number;
    bgG: number;
    bgB: number;
    bgA: number;
};
/**
 * Camera for one render. The basis rows are (right, down, forward) of the
 * world→camera rotation.
 */
type SceneView = {
    basis: CameraBasis;
    near: number;
    focusDistance: number;
    apertureScale: number;
};
/**
 * The samples of one frame. `views` renders exactly those views and
 * averages them (one view is a plain render). Otherwise the frame is
 * adaptive: `view(stream, k)` is sample `k` of one of two independent
 * streams, which alternate until the 99th-percentile pixel error their
 * disagreement estimates falls to `error` levels (checked at the counts
 * `isCheckpoint` accepts) or `maxSamples` have rendered.
 */
type SamplePlan = {
    views: SceneView[];
} | {
    view: (stream: number, k: number) => SceneView;
    error: number;
    maxSamples: number;
};
/** A rendered frame: its pixels and the most samples any group of it took. */
type RenderedFrame = {
    pixels: Uint8Array;
    samples: number;
    /**
     * Progress frames only: an estimate in [0, 1] of how far the frame has
     * come, never decreasing. A fixed count reports the samples taken; an
     * adaptive frame the larger of its samples against the cap and how far its
     * estimated error has fallen, on a log scale, from the first estimate
     * toward the target. Groups count in equal parts.
     */
    progress?: number;
};
/** Options of one frame's render. */
type RenderOptions = {
    /** Aborts the frame between samples, rejecting with the signal's reason. */
    signal?: AbortSignal;
    /**
     * Receives the frame so far while a frame of several samples renders: the
     * mean of the samples taken, and the groups already finished. The first
     * comes after the first sample, the rest about every `progressInterval`
     * of GPU time. `pixels` is reused: draw or copy it before returning.
     */
    onProgress?: (frame: RenderedFrame) => void;
    /** Milliseconds of GPU time between progress frames; default 250, 0 for every sample. Each costs a resolve and a readback. */
    progressInterval?: number;
};
/**
 * One range of the streamed path: `count` gaussians' layer records in
 * compositing order, as read from the source. The rasterizer releases the
 * buffers once uploaded.
 */
type StreamedRange = {
    count: number;
    position: ChunkData;
    geometric: ChunkData;
    color: ChunkData;
};
/** The scene's order for one view: `order[0..visible)` are the visible gaussians, front to back. */
type SortedOrder = {
    order: Uint32Array;
    visible: number;
};
/**
 * The 99th-percentile error of an error histogram: the upper edge of the
 * bin where the cumulative count reaches 99% of the pixels, or infinity
 * when that is the last bin, which also counts every larger error.
 *
 * @param histogram - Pixel counts per bin.
 * @returns The error, in 8-bit output levels.
 */
declare const histogramP99: (histogram: Uint32Array) => number;
/**
 * Splat rasterizer over gaussians on the GPU: a {@link ChunkSource}'s LOD 0
 * the upload methods hold, or caller-owned resources read in place
 * (`useInput`).
 *
 * Ways to hold the scene, chosen by the caller:
 *
 * - **Resident** (`uploadScene`): the source's three layers are uploaded once
 *   as they are stored, and a render sends only the camera.
 * - **External** (`useInput`): the gaussians stay where the caller keeps
 *   them, in one or more parts (see {@link GaussianInput}); nothing is
 *   uploaded and nothing copied.
 * - **Streamed** (`uploadPositions` or `prepareStreamed`): only the position
 *   layer is resident, or nothing at all, and the caller streams the
 *   gaussians' records per pass in depth order, in ranges the rasterizer
 *   uploads into range-sized buffers. With the positions resident the GPU
 *   sorts and hands the order back (`sortedOrder`); otherwise the caller
 *   sorts. Attribute memory is bounded by the range size.
 *
 * A render, per group (sub-frame) and sample: a projector compute reads
 * every gaussian of a part (or range), culls it against the group, and
 * writes its depth key and, if it survives, a cache record holding its
 * screen centre, inverse 2D covariance, opacity and colour, at its global
 * index → three compaction passes pack the survivors' keys and indices in
 * index order → a stable radix sort orders them front to back (ties by
 * index; streamed ranges arrive sorted and skip it) → one instanced draw
 * blends a quad per survivor into a float colour target, front to back in
 * transmittance form (rgb += colour × α × T, T ×= 1 − α), which finalize
 * and accumulate read directly. Streamed ranges blend into the same
 * target one after another. The target is RGBA32F where the device can
 * blend it (`float32-blendable`), RGBA16F otherwise.
 *
 * Per gaussian (resident) it holds the cache record (44 bytes, 32 at f16),
 * a depth key, the packed key and index, and the sorter's three ping-pong
 * buffers (12 bytes): 68 bytes, 56 at f16.
 */
declare class GpuSceneRasterizer {
    private device;
    private options;
    private shaders;
    private bgFormats;
    private computes;
    /** Sorts the survivors of a pass, indirectly: their count stays on the GPU. */
    private sorter;
    /** Sorts the whole scene for `sortedOrder`; separate so neither rebuilds its passes. */
    private depthSort;
    private maxDispatchDim;
    private dispatchSize;
    private colorF32;
    private depthKeysShader;
    private projectShader;
    private countCompute;
    private scanCompute;
    private compactCompute;
    /** Writes a pass's indirect draw and sort arguments from the survivor count. */
    private argsCompute;
    private argsShader;
    private argsFormat;
    private drawCommands;
    private finalizeCompute;
    private accumulateCompute;
    private resolveCompute;
    private errorCompute;
    private drawShader;
    private drawFormat;
    /** The draw's constants, see `QuadParams` in quad-draw.ts. */
    private drawParams;
    private drawParamsData;
    private drawBindGroup;
    private vertexBuffer;
    private indexBuffer;
    private colorTexture;
    private renderTarget;
    /** Clears the target to no colour and full transmittance. */
    private clearPass;
    /** Draws into the target, keeping what is there. */
    private drawPass;
    private blend;
    /** The colour target's format: `PIXELFORMAT_RGBA32F`, or `PIXELFORMAT_RGBA16F` where the device cannot blend f32. */
    readonly colorFormat: number;
    private groupOriginX;
    private groupOriginY;
    private minAlpha;
    /** Gaussians in the scene. */
    private numSplats;
    /** Rows the per-pass buffers hold: the scene when resident, one range when streamed. */
    private capacity;
    private streamed;
    private ready;
    /** The depth-key dispatch over the resident positions (streamed with the GPU sort only). */
    private keyCompute;
    /** Project dispatches, one per input part; streamed, one over the range buffers. */
    private projectParts;
    /** The layers the layer input reads: the scene when resident, the current range when streamed. */
    private positionBuffer;
    private geometricBuffer;
    private colorBuffer;
    /** The scene's positions for the depth keys when streaming with the GPU sort. */
    private scenePositionBuffer;
    private depthKeysBuffer;
    private cacheBuffer;
    /** Depth key per row at its index, the sentinel if dropped. */
    private keysBuffer;
    /** The live keys and their indices packed in index order: the sort's input. */
    private compactKeysBuffer;
    private compactIndicesBuffer;
    private blockOffsetsBuffer;
    private orderReadback;
    private visibleReadback;
    private zero;
    private visibleCountBuffer;
    /** Survivors of the last compaction. */
    private survivorsBuffer;
    private outputBuffer;
    private accumABuffer;
    private accumBBuffer;
    private histogramBuffer;
    private histogramZeros;
    private histogramReadback;
    /** Pixels per group axis. */
    readonly groupPixelW: number;
    readonly groupPixelH: number;
    constructor(device: GraphicsDevice, options: SceneRasterizerOptions);
    private createCompute;
    /**
     * Hold the whole scene resident: upload the source's LOD 0 layers as
     * stored and allocate the per-gaussian buffers. The allocations run
     * inside an out-of-memory error scope; if the device refuses any of them,
     * everything is released and a {@link ResidentUploadError} is thrown so
     * the caller can fall back to a streamed tier.
     *
     * @param source - The scene.
     * @param pool - Pool for the chunk read buffers.
     */
    uploadScene(source: ChunkSource, pool: ChunkDataPool): Promise<void>;
    /**
     * Stream the scene with the GPU sort: only the position layer is
     * resident, for the depth keys; the gaussians' records arrive per pass in
     * ranges of up to `rangeRows`, in the order `sortedOrder` hands back.
     * Throws {@link ResidentUploadError} on out-of-memory.
     *
     * @param source - The scene.
     * @param pool - Pool for the chunk read buffers.
     * @param rangeRows - Most gaussians per streamed range.
     */
    uploadPositions(source: ChunkSource, pool: ChunkDataPool, rangeRows: number): Promise<void>;
    /**
     * Stream the scene with the caller's sort: nothing resident but the
     * range buffers. Throws {@link ResidentUploadError} on out-of-memory.
     *
     * @param numSplats - Gaussians in the scene.
     * @param rangeRows - Most gaussians per streamed range.
     * @param numSHBands - The scene's SH bands, sizing the colour range buffer.
     */
    prepareStreamed(numSplats: number, rangeRows: number, numSHBands: SHBands): Promise<void>;
    /**
     * Render from caller-owned GPU resources: allocate the per-gaussian
     * working buffers for the input's parts and bind each part's resources.
     * Nothing is uploaded. The rasterizer must have been constructed with
     * the input's code (`options.input`). Throws {@link ResidentUploadError}
     * on out-of-memory.
     *
     * @param parts - The input's parts.
     */
    useInput(parts: GaussianInputPart[]): Promise<void>;
    /**
     * Render one frame: one view, the mean of fixed views, or an adaptive
     * set of samples (see {@link SamplePlan}). Resident or external scene.
     *
     * @param plan - The frame's samples.
     * @param options - Abort and progress.
     * @returns The frame's RGBA bytes, `imageWidth × imageHeight × 4`, and its sample count.
     */
    render(plan: SamplePlan, options?: RenderOptions): Promise<RenderedFrame>;
    /**
     * Render one frame streaming the gaussians' records per sample.
     * `ranges(view)` yields the view's visible gaussians front to back in
     * ranges of at most the prepared row count, each blended into the target
     * after the last; the next range is requested while the current one
     * draws. For a multi-group image the ranges are requested once per group
     * and sample.
     *
     * @param plan - The frame's samples.
     * @param ranges - Produces a view's depth-sorted ranges.
     * @param options - Abort and progress.
     * @returns The frame's RGBA bytes, `imageWidth × imageHeight × 4`, and its sample count.
     */
    renderStreamed(plan: SamplePlan, ranges: (view: SceneView) => AsyncIterable<StreamedRange>, options?: RenderOptions): Promise<RenderedFrame>;
    /**
     * Depth sort the scene for the view in the current uniforms and read the
     * order back: `order[0..visible)` are the gaussians in front of the near
     * plane, front to back. Streamed path with resident positions only; call
     * from within a `renderStreamed` range producer.
     *
     * @returns The sorted order and the visible count.
     */
    sortedOrder(): Promise<SortedOrder>;
    private checkLayerInput;
    /**
     * Binds the layer input's three buffers: `position` as given, the other
     * layers from the current layer buffers (the range buffers when
     * streaming).
     *
     * @param position - The buffer bound as the position layer.
     * @returns The bind function of the part.
     */
    private bindLayers;
    /**
     * Replace the input parts: a project compute per part, bound to the
     * part's resources and the per-gaussian buffers.
     *
     * @param parts - The parts, in global index order.
     */
    private setProjectParts;
    /**
     * Per-row buffers for `rows` gaussians: cache records, depth keys and the
     * compaction's packed keys and indices; the survivor sort is sized to match.
     *
     * @param rows - Rows the buffers hold.
     */
    private allocateWorking;
    /**
     * Allocates the survivor sorter's buffers now, inside the caller's error
     * scope, rather than on its first sort (which would put an allocation
     * failure outside the out-of-memory fallback). The sorter is indirect, so
     * a throwaway sort would need indirect dispatch slots; instead this runs
     * the two allocation steps the engine's sorters take before dispatching
     * (private engine API, as elsewhere here), with drawQuads's arguments:
     * 32 bits, initial values, last pass skipped, destructive keys. The first
     * real sort then finds its buffers in place.
     *
     * @param rows - Most survivors a sort takes.
     */
    private reserveSorter;
    /**
     * Keys buffer for `n` gaussians and the depth sorter's ping-pong buffers:
     * the sorter allocates on its first sort, so run one on the still-empty
     * keys here, inside the caller's error scope.
     *
     * @param n - Gaussians in the scene.
     */
    private allocateDepthSort;
    /**
     * Range buffers for the streamed path: the three layers and the per-row
     * buffers for `rangeRows` gaussians.
     *
     * @param rangeRows - Most gaussians per range.
     * @param numSHBands - Sizes the colour buffer.
     */
    private allocateRange;
    /**
     * Upload one streamed range into the range buffers.
     *
     * @param range - The range.
     */
    private uploadRange;
    /**
     * The group loop: per group, render the plan's samples into the running
     * state one after another, then finalize (one view) or accumulate them
     * and pack the mean; read the group back. Samples run inside groups so
     * the accumulators stay group-sized.
     *
     * @param plan - The frame's samples.
     * @param options - The abort signal, checked before every sample, and the progress callback.
     * @param slice - Draws one view into the colour target, in the current uniforms.
     * @returns The frame.
     */
    private renderGroups;
    /**
     * Project `rows` gaussians for the view and group in the current uniforms
     * (every input part, or the current streamed range) and pack the
     * survivors' keys and indices in index order; their count stays on the GPU.
     *
     * @param rows - Rows to project and pack.
     */
    private projectAndCompact;
    /**
     * Blend the quads of the last compaction's survivors into the colour
     * target, front to back, and submit. Their count drives the draw (and
     * the sort) on the GPU: the args pass writes the indirect arguments into
     * slots claimed from the device, which are handed back once the pass is
     * submitted, since the slots only recycle at frame end and the command
     * line has no frames (the editor renders between its frames, where none
     * are claimed).
     *
     * @param sort - Sort the survivors by depth; a streamed range arrives sorted.
     */
    private drawQuads;
    /**
     * The 99th-percentile pixel error of the active group's adaptive frame,
     * estimated from the disagreement of its two sample streams.
     *
     * @param counts - Samples in accumulators A and B.
     * @param tilesX - Active group width in tiles.
     * @param tilesY - Active group height in tiles.
     * @returns The error, in 8-bit output levels.
     */
    private estimateError;
    private dispatch2D;
    private setUniforms;
    /**
     * Run `allocate` inside an out-of-memory error scope, releasing the scene
     * and throwing {@link ResidentUploadError} if the device reports one.
     *
     * @param allocate - Creates the buffers.
     */
    private guardAllocation;
    private workDone;
    private submit;
    private destroyParts;
    private releaseScene;
    /** Release all GPU resources. */
    destroy(): void;
}
export { GpuSceneRasterizer, ResidentUploadError, histogramP99, type RenderedFrame, type RenderOptions, type SamplePlan, type SceneRasterizerOptions, type SceneView, type StreamedRange, type SortedOrder };
