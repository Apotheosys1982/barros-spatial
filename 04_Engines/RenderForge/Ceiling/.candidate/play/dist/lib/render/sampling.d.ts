import type { SamplePlan, SceneView } from '../gpu/gpu-scene-rasterizer';
import type { RenderCamera } from './camera';
/**
 * How a frame samples the shutter and the lens. Each sample is one full
 * render at a shutter time `t` and lens point `(x, y)`; the frame is the mean
 * of its samples in linear light.
 *
 * - With `samples`, exactly that many renders: shutter times stratified
 *   across the shutter, lens points spread evenly over the disc in opposite
 *   pairs, and each pair at adjacent times so it still cancels locally. The
 *   output is the same on every run and GPU.
 * - Otherwise adaptive: two independent sample streams alternate, and the
 *   frame stops once their disagreement says the error of their mean is
 *   below `quality` (the 99th-percentile pixel error, in 8-bit output
 *   levels) or `maxSamples` is reached.
 *
 * Without `motion` and `lens` there is nothing to sample and the frame is
 * one render.
 */
type FrameSampling = {
    /**
     * The camera for a sample: `t` in [0, 1) across the shutter (0.5 when
     * `motion` is false), `(x, y)` the lens point in the unit disc ((0, 0)
     * when `lens` is false). Offset a pinhole camera to its lens point with
     * `lensCamera`.
     */
    camera: (t: number, x: number, y: number) => RenderCamera;
    /** Sample the shutter (motion blur). */
    motion: boolean;
    /** Sample the lens (depth of field). */
    lens: boolean;
    /** Render exactly this many samples. Overrides `quality`. */
    samples?: number;
    /**
     * Adaptive target: `'draft'`, `'normal'` or `'high'` (2, 1 and 0.5
     * levels), or the error in levels, at least 0.25 (the estimator's
     * resolution). Default `'normal'`.
     */
    quality?: SamplingQuality | number;
    /** Most samples an adaptive frame renders. Default 512. */
    maxSamples?: number;
};
/** Named adaptive targets. */
type SamplingQuality = 'draft' | 'normal' | 'high';
/** 99th-percentile pixel error, in 8-bit output levels, each named quality stops at. */
declare const QUALITY_ERROR: Record<SamplingQuality, number>;
/** Default cap on the samples of an adaptive frame. */
declare const DEFAULT_MAX_SAMPLES = 512;
/**
 * Sample counts at which an adaptive frame checks its error: powers of two
 * from {@link MIN_ADAPTIVE_SAMPLES} and the midpoints between them, so a
 * frame overshoots what it needs by at most half again.
 *
 * @param n - Samples rendered so far.
 * @returns True when the frame should check its error.
 */
declare const isCheckpoint: (n: number) => boolean;
/**
 * The error target in levels for a quality setting.
 *
 * @param quality - A named quality or a level count.
 * @returns The target, in 8-bit output levels.
 */
declare const qualityError: (quality?: SamplingQuality | number) => number;
/**
 * Sample `k` of adaptive stream `stream`: its shutter time and lens point.
 * The active dimensions take the first Sobol dimensions in order (time,
 * then the lens's two), so a lens-only frame samples its disc with the
 * best-stratified pair.
 *
 * @param stream - 0 or 1.
 * @param k - Sample index within the stream.
 * @param motion - Sample the shutter.
 * @param lens - Sample the lens.
 * @returns `[t, x, y]`.
 */
declare const adaptiveSample: (stream: number, k: number, motion: boolean, lens: boolean) => [number, number, number];
/**
 * The `n` samples of a fixed-count frame: shutter times at the centres of
 * `n` equal strata; lens points from {@link aperturePoints}, its opposite
 * pairs (and odd-count triple) shuffled as units with a fixed seed and laid
 * on consecutive times, so time and lens are decorrelated while every
 * group still cancels about the lens centre locally in time.
 *
 * @param n - Sample count.
 * @param motion - Sample the shutter.
 * @param lens - Sample the lens.
 * @returns `[t, x, y]` per sample.
 */
declare const fixedSamples: (n: number, motion: boolean, lens: boolean) => [number, number, number][];
/**
 * The rasterizer's plan for a frame's sampling.
 *
 * @param sampling - The frame's sampling.
 * @param toView - Converts a sample's camera to a rasterizer view (validating it).
 * @returns The plan.
 * @ignore
 */
declare const samplePlan: (sampling: FrameSampling, toView: (camera: RenderCamera) => SceneView) => SamplePlan;
export { adaptiveSample, fixedSamples, isCheckpoint, qualityError, samplePlan, DEFAULT_MAX_SAMPLES, QUALITY_ERROR, type FrameSampling, type SamplingQuality };
