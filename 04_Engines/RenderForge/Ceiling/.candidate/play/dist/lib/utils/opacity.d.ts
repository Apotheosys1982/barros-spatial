/**
 * True opacity `A` (a source's opacity slot) is stored and drawn up to this value,
 * `(255 / 204)^2 = 1.25^2`, the top of the 8-bit encoding. Merges can owe far more (the
 * moment-matched mass double-counts children that overlap along a view), but on five scenes at deep
 * LOD levels the render improves as `A` is capped, down to ~1.55, and the decimator's own cascade is
 * unaffected by capping it there (scenes/alpha-study/RESULTS.md).
 */
declare const OPACITY_MAX = 1.5625;
/**
 * Encode true opacity as one byte, `b = round(204 * sqrt(A))`: the square root gives fine steps at
 * the low opacities that overlapping translucent layers are built from, and byte 204 is exactly
 * `A = 1`, where trained scenes keep their saturated gaussians. Values above OPACITY_MAX are clamped.
 *
 * @param a - True opacity.
 * @returns The byte, 0..255.
 */
declare const encodeOpacityByte: (a: number) => number;
/**
 * Decode a byte of {@link encodeOpacityByte}: `A = (b / 204)^2`, which is `(1.25 * v)^2` with `v`
 * the byte as a unit value `b / 255`.
 *
 * @param b - The byte, 0..255.
 * @returns True opacity, 0..OPACITY_MAX.
 */
declare const decodeOpacityByte: (b: number) => number;
/**
 * Constants of {@link plateauCore} for a renderer truncating at `cutoff` σ: `u0 = sqrt(r0² + q t) - r0`.
 * A unit-peak splat drawn as `exp(-ρ²/2) - f`, `f = exp(-cutoff² / 2)`, has its radius remapped past an
 * opaque core of radius `u0` (a fraction of the cutoff): `ρ → max(0, ρ - u0 cutoff) / (1 - u0)`. Its
 * drawn mass, over a plain gaussian's, is `1 + (a u0² + b u0) / G1`, with `G0` and `G1` the integrals of
 * `g(x) = exp(-cutoff² x² / 2) - f` and `x g(x)` over `x` in [0, 1], `a = g(0)/2 - G0 + G1` and
 * `b = G0 - 2 G1`; the root drawing `1 + t` times the mass is `r0 = b / 2a`, `q = G1 / a`. A renderer that
 * also renormalizes by `1 / (1 - f)` scales every splat alike, so the constants are unaffected.
 *
 * @param cutoff - The renderer's truncation radius, in σ.
 * @returns The constants r0 and q.
 */
declare const plateauCoreConstants: (cutoff: number) => {
    r0: number;
    q: number;
};
/**
 * Core radius that draws true opacity `A` with exactly its mass: a unit-peak splat whose inner `u0` of
 * the cutoff radius is opaque and whose plain gaussian falloff is stretched over the rest (see
 * {@link plateauCoreConstants}). Its footprint, culls and extent are the plain gaussian's; 0 for `A ≤ 1`.
 *
 * @param a - True opacity, capped at OPACITY_MAX.
 * @param cutoff - The renderer's truncation radius, in σ.
 * @returns The core radius u0, as a fraction of the cutoff (0..0.24 at 3σ).
 */
declare const plateauCore: (a: number, cutoff: number) => number;
/**
 * The PLY `opacity` logit for true opacity `A`, as standard (logit) PLY output and
 * DataTables store it: `logit(A)`, with `A` exactly 1 as `+Infinity` and exactly 0 (or
 * below) as `-Infinity`, so infinite logits round-trip (in f32 every logit above ~17.3
 * reads as `A = 1`, and every one below ~-104 as `A = 0`), and `A` above 1 as the
 * logit of the largest f32 below 1, the largest finite logit an f32 opacity reads
 * as. NaN stays NaN.
 *
 * @param a - True opacity.
 * @returns The logit.
 */
declare const opacityToLogit: (a: number) => number;
export { OPACITY_MAX, encodeOpacityByte, decodeOpacityByte, opacityToLogit, plateauCoreConstants, plateauCore };
