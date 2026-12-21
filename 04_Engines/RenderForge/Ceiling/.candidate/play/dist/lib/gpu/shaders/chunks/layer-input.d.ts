/**
 * The rasterizer's own {@link GaussianInput} code: gaussians held as a
 * source's `position`, `geometric` and `color` layers are stored (3, 8 and
 * 3 + SH floats per gaussian), in storage buffers the scene tiers upload.
 *
 * SH evaluation is selected by the `SH_BAND_n` defines and reads
 * `COEFFS_PER_CHANNEL` coefficients per channel, channel-major.
 *
 * @param firstBinding - Binding of the position layer; geometric and colour follow.
 * @param coeffsPerChannel - Per-channel SH coefficient count (0/3/8/15/24).
 * @param antialiased - The scene was trained with anti-aliasing.
 * @returns WGSL source.
 */
declare const layerInputWgsl: (firstBinding: number, coeffsPerChannel: number, antialiased: boolean) => string;
export { layerInputWgsl };
