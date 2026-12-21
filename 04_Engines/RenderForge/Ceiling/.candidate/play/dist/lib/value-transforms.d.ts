/**
 * Conversions between user-friendly ("transformed") column values and raw PLY
 * storage values, shared by the `DataTable` process path and the `ChunkSource`
 * filter passes so the two stay byte-for-byte in agreement.
 *
 * - `opacity`, `scale_*`, `f_dc_*` are exposed to users in linear / 0-1 space
 *   but stored in logit / log / SH-DC space in PLY files and DataTables.
 *   `inverseTransforms` maps a user-friendly value to that raw space;
 *   `forwardTransforms` maps a source's stored value back for display (a
 *   `ChunkSource` stores true opacity, so opacity needs no transform there).
 * - `rawColumnMap` resolves a `*_raw` column name to its underlying column
 *   (compare the stored value directly, skipping the user-friendly conversion).
 * - `isTransformColumn` reports whether a column's stored value is affected by a
 *   pending spatial transform (and so must be baked before comparison).
 */
declare const SH_C0 = 0.28209479177387814;
declare const inverseTransforms: Record<string, (v: number) => number>;
declare const forwardTransforms: Record<string, (v: number) => number>;
declare const rawColumnMap: Record<string, string>;
/**
 * The value `opacity_raw` compares for true opacity `a` against threshold `v`: the
 * `opacity` logit a standard PLY stores for `a` (f32; opacity above 1 as its clamped
 * logit), or `v` itself when `v` is a logit that reads as exactly `a` (`a` below 1).
 * A source keeps true opacity, not the logit it was read from, so a read logit comes
 * back only within f32 rounding of its opacity; matching it this way keeps a logit
 * equal to itself after a read (`opacity_raw eq 1` holds for a logit of exactly 1)
 * while every other comparison is against the exact stored logit.
 *
 * @param a - True opacity.
 * @param v - The threshold logit.
 * @returns The value to compare with `v`.
 */
declare const opacityRaw: (a: number, v: number) => number;
/**
 * Whether a column's stored value is affected by a pending spatial transform.
 * @param name - The column name.
 * @returns `true` for position / rotation / scale / `f_rest_*` columns.
 */
declare const isTransformColumn: (name: string) => boolean;
export { SH_C0, inverseTransforms, forwardTransforms, rawColumnMap, isTransformColumn, opacityRaw };
