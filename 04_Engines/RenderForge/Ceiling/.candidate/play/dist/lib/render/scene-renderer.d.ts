import type { GraphicsDevice } from 'playcanvas';
import type { ChunkDataPool, ChunkSource, SHBands } from '../chunk';
import type { RenderedFrame, RenderOptions, SceneView } from '../gpu/gpu-scene-rasterizer';
import type { Projection, RenderCamera } from './camera';
import type { FrameSampling } from './sampling';
/**
 * Per-gaussian working bytes besides the layers: the cache record, the
 * depth key, the packed key and index, and the survivor sort's three
 * ping-pong buffers.
 */
declare const WORKING_BYTES: number;
type BackgroundRGBA = {
    r: number;
    g: number;
    b: number;
    a: number;
};
/**
 * The group (sub-frame) size in tiles for an image: the whole image when
 * it fits the pixel budget, one storage binding and the device's texture
 * size, else a grid of groups. Equirect footprints wrap across the X axis,
 * so its X extent is never split.
 *
 * @param device - The graphics device.
 * @param projection - The projection.
 * @param width - Image width in pixels.
 * @param height - Image height in pixels.
 * @returns Group width and height in tiles.
 * @ignore
 */
declare const groupTiles: (device: GraphicsDevice, projection: Projection, width: number, height: number) => {
    groupTilesX: number;
    groupTilesY: number;
};
/**
 * A rasterizer view of a camera, checked against the renderer's projection
 * and size.
 *
 * @param camera - The camera.
 * @param projection - The renderer's projection.
 * @param width - The renderer's image width.
 * @param height - The renderer's image height.
 * @returns The view.
 * @ignore
 */
declare const cameraView: (camera: RenderCamera, projection: Projection, width: number, height: number) => SceneView;
/**
 * How the scene is held for rendering, from most to least GPU memory:
 * `resident` (every layer on the GPU, nothing per pass), `streamed-gpu`
 * (positions and the depth sort on the GPU; attributes streamed from the
 * source per pass in sorted order), `streamed-cpu` (positions in RAM and the
 * sort on the CPU; only range-sized buffers on the GPU).
 */
type SceneTier = 'resident' | 'streamed-gpu' | 'streamed-cpu';
/** Fixed per-scene render settings; the camera pose varies per {@link SceneRenderer.render}. */
type SceneRendererOptions = {
    projection: Projection;
    width: number;
    height: number;
    background: BackgroundRGBA;
    /** Clamp frame-filling splats to the image; default true. */
    sizeClamp?: boolean;
    /** Most GPU bytes a tier may hold for the scene; tiers past it are skipped. Default: unlimited. */
    residentBudget?: number;
    /** Use this tier regardless of fit (tests); default picks the first that fits. */
    tier?: SceneTier;
    /** Draw opacity above 1 with the over-unity profile; default true (false clamps it to 1). */
    compensation?: boolean;
    /** Screen-space filter, in pixels², of scenes trained with anti-aliasing; default `AA_FILTER_COV` (0.1). */
    antiAliasFilterSize?: number;
};
/**
 * Bytes of GPU memory the resident tier holds for a scene: the three layers
 * as stored plus the per-splat working buffers (cache records, depth keys,
 * the packed keys and indices and the sort's ping-pong buffers).
 *
 * @param numSplats - Row count.
 * @param numSHBands - SH bands above DC.
 * @returns Resident bytes.
 */
declare const residentSceneBytes: (numSplats: number, numSHBands: SHBands) => number;
/**
 * Whether a scene's resident buffers each fit one storage binding on this
 * device: the largest per-splat buffer is the cache record or the colour
 * layer.
 *
 * @param device - The graphics device.
 * @param numSplats - Row count.
 * @param numSHBands - SH bands above DC.
 * @returns True when every per-scene buffer fits a binding.
 */
declare const residentSceneFits: (device: GraphicsDevice, numSplats: number, numSHBands: SHBands) => boolean;
/**
 * Renders many views of one scene held on the GPU, or streamed through it.
 *
 * Construct, `upload()` once, then `render()` per view. `upload` picks the
 * first {@link SceneTier} that fits the device's binding limit and the
 * caller's budget, falling to the next when the device refuses the
 * allocation. A render sends the GPU only the camera when resident; the
 * streamed tiers gather the gaussians' records from the source per pass in
 * depth order. See {@link GpuSceneRasterizer}.
 */
declare class SceneRenderer {
    private device;
    private source;
    private pool;
    private options;
    private numSHBands;
    private raster;
    /** Most gaussians per streamed range: a pool chunk, or fewer if a range buffer would exceed a binding. */
    private rangeRows;
    /** `streamed-cpu` only: the positions and the sort's scratch. */
    private positions;
    private candidates;
    private sortScratch;
    /** Gaussians in the scene (LOD 0). */
    readonly numSplats: number;
    /** The tier `upload` chose, or null before it ran. */
    tier: SceneTier | null;
    /** GPU bytes the chosen tier holds for the scene. */
    gpuBytes: number;
    constructor(device: GraphicsDevice, source: ChunkSource, pool: ChunkDataPool, options: SceneRendererOptions);
    /**
     * Load the scene into the first tier that fits. Throws
     * `ResidentUploadError` only if even the range buffers are refused.
     *
     * @returns The tier chosen.
     */
    upload(): Promise<SceneTier>;
    private chose;
    /**
     * Render one view.
     *
     * @param camera - Camera in the scene's space; must match the projection and
     * size the renderer was built with.
     * @returns RGBA bytes, `width × height × 4`.
     */
    render(camera: RenderCamera): Promise<Uint8Array>;
    /**
     * Render one frame sampling the shutter and the lens: a fixed number of
     * samples, or adaptively until the estimated error reaches the quality
     * target (see {@link FrameSampling}).
     *
     * @param sampling - The frame's cameras and sampling.
     * @param options - Abort and progress (see {@link RenderOptions}).
     * @returns The frame's RGBA bytes, `width × height × 4`, and the samples it took.
     */
    renderFrame(sampling: FrameSampling, options?: RenderOptions): Promise<RenderedFrame>;
    private toView;
    private renderPlan;
    /**
     * The streamed tiers' range producer: the view's visible gaussians in
     * depth order, gathered from the source in ranges. The source coalesces
     * each gather into file-order reads internally.
     *
     * @param view - The view being rendered.
     * @yields One range at a time; the rasterizer releases its buffers.
     */
    private ranges;
    /**
     * `streamed-cpu`: read the position layer into RAM for the cull and sort.
     */
    private loadPositions;
    /**
     * `streamed-cpu`: the near-plane cull and depth sort on the CPU, with the
     * GPU key pass's tests.
     *
     * @param view - The view.
     * @returns The visible gaussians front to back.
     */
    private cpuOrder;
    destroy(): void;
}
export { SceneRenderer, WORKING_BYTES, cameraView, groupTiles, residentSceneBytes, residentSceneFits, type SceneRendererOptions, type SceneTier };
