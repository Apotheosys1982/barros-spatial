import type { ChunkDataPool, ChunkSource } from '../chunk';
import type { FileSystem } from '../io/write';
import type { Projection } from '../render/camera';
import type { CameraTrack } from '../render/camera-track';
import type { SamplingQuality } from '../render/sampling';
import type { DeviceCreator } from '../types';
type Vec3Like = {
    x: number;
    y: number;
    z: number;
};
/**
 * Options for writing a rendered splat image.
 */
type WriteImageOptions = {
    /**
     * Output filename ending in `.webp`. With `cameraTrack`, each frame is
     * written as `<stem>.NNNN.webp` (zero-padded frame index).
     */
    filename: string;
    /** The scene to render (its LOD 0). Its pending transform is honoured by moving the camera into the scene's space. */
    source: ChunkSource;
    /** Pool for the source's read buffers; its chunk size must be at least the source's. */
    pool: ChunkDataPool;
    /**
     * Camera projection mode. Default: `'pinhole'`.
     *
     * - `'pinhole'` — perspective camera using `fov`.
     * - `'equirect'` — full 360° × 180° equirectangular panorama from
     *   `cameraPosition`. Ignores `fov`. Requires `width === 2 × height`;
     *   default resolution is 2048 × 1024.
     * - `'ortho'` — orthographic camera showing `orthoHeight` world units
     *   above and below the image centre. Ignores `fov`; no depth of field.
     */
    projection?: Projection;
    /** Half the image height in world units, for `projection: 'ortho'` (required there). */
    orthoHeight?: number;
    /** Camera position in world space. Default: (2, 1, -2). Ignored with `cameraTrack`. */
    cameraPosition?: Vec3Like;
    /** Point the camera looks at, in world space. Default: (0, 0, 0). Ignored with `cameraTrack`. */
    lookAt?: Vec3Like;
    /** World-space up vector. Default: (0, 1, 0). */
    up?: Vec3Like;
    /**
     * Vertical field of view in degrees. Default: 60 for `pinhole`. Must be
     * omitted for `equirect` (throws if supplied). With `cameraTrack`, the
     * track's per-pose fov takes precedence.
     */
    fov?: number;
    /** Output image width in pixels. Default: 1280 (pinhole) or 2048 (equirect). */
    width?: number;
    /** Output image height in pixels. Default: 720 (pinhole) or 1024 (equirect). */
    height?: number;
    /** Near clip distance in world units. Splats with camera-space depth <= near are culled. Default: 0.2 (matches the reference 3DGS rasterizer). */
    near?: number;
    /** RGBA background, each channel in [0, 1]. Default: (0, 0, 0, 1). */
    background?: {
        r: number;
        g: number;
        b: number;
        a: number;
    };
    /**
     * Aperture as a photographic f-stop (e.g. 2.8, 5.6, 11). Enables
     * defocus blur / depth-of-field: smaller numbers = stronger blur.
     * Defaults to disabled. Pinhole only — passing this with
     * `projection: 'equirect'` is an error.
     */
    fStop?: number;
    /**
     * Camera-space Z of the focus plane in world units. Defaults to the
     * distance from `cameraPosition` to `lookAt` along the forward axis
     * (i.e. focus on the look-at point) when `fStop` is set. Has no
     * effect without `fStop`. Pinhole only — passing this with
     * `projection: 'equirect'` is an error.
     */
    focusDistance?: number;
    /**
     * Vertical sensor height in world units, used to give `fStop` a
     * defined physical meaning. Default `0.024` matches a 35mm
     * full-frame sensor when world units are meters. Scale this with
     * your scene's units (e.g. world unit = decimeter → 0.24, world
     * unit = millimeter → 24). Has no effect without `fStop`.
     */
    sensorSize?: number;
    /**
     * End camera position for motion blur. When set, enables camera
     * motion blur: the camera moves from (`cameraPosition`, `lookAt`,
     * `up`) at shutter-open to (`cameraEndPosition`, `lookAtEnd`,
     * `upEnd`) at shutter-close, and the frame averages renders at
     * instants across the shutter (see `samples`). Not valid with
     * `cameraTrack`, whose motion blur comes from `shutter`.
     */
    cameraEndPosition?: Vec3Like;
    /**
     * End look-at target for motion blur. Defaults to `lookAt` when
     * motion blur is enabled.
     */
    lookAtEnd?: Vec3Like;
    /**
     * End up vector for motion blur. Defaults to `up` when motion blur
     * is enabled.
     */
    upEnd?: Vec3Like;
    /**
     * Shutter fraction in `[0, 1]`. For a start→end segment, the portion
     * actually integrated, centered on the midpoint (standard
     * shutter-angle convention: 1.0 = full motion, 0.5 = 180° shutter);
     * default `0.5`. For a `cameraTrack`, setting it enables motion blur
     * over that fraction of the frame interval, centered on each frame;
     * default off.
     */
    shutter?: number;
    /**
     * Renders averaged per frame under motion blur and/or depth of field,
     * each at its own shutter instant and lens point (one sample covers
     * both, so the counts do not multiply). Exactly this many, with
     * stratified instants and evenly spread lens points; the output is the
     * same on every run. Cost is N× a single render. Without `samples` the
     * frame samples adaptively to `quality`. Ignored for frames without
     * motion blur or depth of field, which are one render.
     */
    samples?: number;
    /**
     * Adaptive sampling target when `samples` is not set: `'draft'`,
     * `'normal'` or `'high'`, or the error itself. A frame renders samples
     * until the estimated 99th-percentile pixel error falls to 2, 1 or 0.5
     * output levels (out of 255), so a frame with little blur stops early
     * and a fast pan keeps going. Default `'normal'`.
     */
    quality?: SamplingQuality | number;
    /** Most samples an adaptive frame renders. Default: 512. */
    maxSamples?: number;
    /**
     * Camera animation to render as a frame sequence. Poses come from the
     * track (position, target and fov per frame; `up` still applies) and
     * the scene stays resident on the GPU across frames.
     */
    cameraTrack?: CameraTrack;
    /** Inclusive frame range of `cameraTrack` to render. Default: every frame. */
    frames?: [number, number];
    /**
     * WebP lossless compression effort, 0–9. Higher levels spend more time
     * trying to reduce file size. Omit to use the default WebP encoder.
     */
    webpEffort?: number;
    /**
     * Most bytes to hold GPU-resident for the scene. The resident path
     * uploads the scene once and renders every pass from it; scenes over
     * this budget, or over the device's binding limits, or that the device
     * refuses to allocate, are streamed from the source on every pass instead.
     * Default: no budget.
     */
    residentBudget?: number;
    /**
     * Draw opacity above 1 (kept by decimation) with the
     * over-unity plateau profile. Default true; false clamps it to 1
     * (debugging, A/B).
     */
    compensation?: boolean;
    /**
     * Screen-space filter, in pixels², that scenes trained with anti-aliasing
     * (splat model `antialiased`) were trained with. They are filtered with it
     * instead of the 0.3 px² dilation, with their opacity scaled so each splat
     * draws its unfiltered mass, as the engine's `antiAliasFilterSize`. Other
     * scenes ignore it. Default: 0.1 (Mip-Splatting's, and the engine's).
     */
    antiAliasFilterSize?: number;
    /** Function returning a GraphicsDevice. Required — rasterization runs on GPU. */
    createDevice?: DeviceCreator;
};
/**
 * Renders the splat scene to a lossless WebP image written via `fs`, or to
 * a sequence of them along a camera track.
 *
 * @param options - Render parameters and target filename.
 * @param fs - File system abstraction for writing the output.
 *
 * @example
 * ```ts
 * await writeImage({
 *     filename: 'view.webp',
 *     source,
 *     pool,
 *     cameraPosition: { x: 0, y: 0, z: 5 },
 *     fov: 60,
 *     width: 1920, height: 1080,
 *     createDevice: async () => myDevice
 * }, fs);
 * ```
 */
declare const writeImage: (options: WriteImageOptions, fs: FileSystem) => Promise<void>;
export { writeImage, type WriteImageOptions };
