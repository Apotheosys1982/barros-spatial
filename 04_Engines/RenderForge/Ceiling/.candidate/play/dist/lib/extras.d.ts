import type { ChunkSource } from './chunk';
/**
 * The same source with `meta.extras` replaced (or removed when `extras` is
 * undefined). Reads are untouched.
 *
 * @param source - The source.
 * @param extras - The application-defined JSON to attach.
 * @returns A source carrying `extras`.
 */
declare const withExtras: (source: ChunkSource, extras: unknown) => ChunkSource;
/**
 * The extras of a combined scene: kept when every input carries the same JSON
 * (or none), dropped with a warning when they disagree — no merge of arbitrary
 * JSON is right.
 *
 * @param sources - The sources being combined.
 * @returns The agreed extras, or undefined.
 */
declare const resolveExtras: (sources: readonly ChunkSource[]) => unknown;
export { withExtras, resolveExtras };
