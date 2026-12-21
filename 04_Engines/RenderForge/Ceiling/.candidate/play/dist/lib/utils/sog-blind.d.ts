import type { ChunkSource, ExtraColumn } from '../chunk';
/**
 * SOG v3 blind data encodings: how one source column is stored in the bytes
 * of a blind texture. Each blind texture holds up to 4 bytes per gaussian
 * (R, G, B, A), filled by its fields in order.
 *
 * - `u8` `u16` `u24` `u32`: unsigned integer, little-endian. The column must
 *   hold integers in range (float columns are accepted when they do).
 * - `f16` `f32`: the IEEE half / single float bits, little-endian.
 * - `unorm8` `unorm16`: a float quantized linearly from [min, max] (default
 *   [0, 1]) onto 0..255 / 0..65535, rounded to the nearest step.
 */
type SogBlindEncoding = 'u8' | 'u16' | 'u24' | 'u32' | 'f16' | 'f32' | 'unorm8' | 'unorm16';
/** One source column stored in a SOG blind texture. */
type SogBlindField = {
    /** Source column (an extra column of the source). */
    column: string;
    /** How the column is stored. Default: the fewest-byte unsigned integer encoding that holds it. */
    encoding?: SogBlindEncoding;
    /** [min, max] mapped onto the full unorm range. unorm encodings only. Default: [0, 1]. */
    range?: [number, number];
};
/** One SOG blind texture: fields filling its 4 bytes (R, G, B, A) in order. */
type SogBlindTexture = SogBlindField[];
/**
 * How a SOG file stored an extra column as blind data: its texture (the index
 * in the file's `blind` list), encoding and unorm range. The SOG reader tags
 * the columns it reads with it, so a SOG write stores them the same way by
 * default.
 */
type SogBlindOrigin = {
    readonly texture: number;
    readonly encoding: SogBlindEncoding;
    readonly range?: readonly [number, number];
};
/** Bytes each encoding occupies. */
declare const BLIND_ENCODING_BYTES: Readonly<Record<SogBlindEncoding, number>>;
declare const isBlindEncoding: (s: string) => s is SogBlindEncoding;
/** Whether the encoding decodes to an unsigned integer (else a float). */
declare const isIntegerEncoding: (e: SogBlindEncoding) => boolean;
/**
 * The shader identifier suffix the engine derives from a field name (it reads
 * the field through `getBlind_<id>()`): characters outside [A-Za-z0-9_] become
 * '_', runs of '_' collapse to one and leading / trailing '_' are dropped.
 *
 * @param name - The field name.
 * @returns The identifier suffix, empty when the name has nothing to keep.
 */
declare const blindFieldId: (name: string) => string;
/** The unsigned integer encoding with the fewest bytes that holds `max`. */
declare const integerEncodingFor: (max: number) => SogBlindEncoding;
/**
 * IEEE half-float bits of `v`, rounded to nearest even. Finite values beyond
 * the half range become infinity; NaN stays NaN.
 *
 * @param v - The value.
 * @returns The 16-bit pattern.
 */
declare const floatToHalfBits: (v: number) => number;
/**
 * The float a half-float bit pattern holds.
 *
 * @param h - The 16-bit pattern.
 * @returns The value.
 */
declare const halfBitsToFloat: (h: number) => number;
/**
 * Encode one value as the unsigned integer the encoding stores.
 *
 * @param v - The column value.
 * @param encoding - The encoding.
 * @param range - [min, max] for unorm encodings.
 * @param column - Column name, for errors.
 * @returns The stored bits (at most 32).
 */
declare const encodeBlindValue: (v: number, encoding: SogBlindEncoding, range: [number, number], column: string) => number;
/**
 * Decode stored bits back to the column value.
 *
 * @param bits - The stored bits.
 * @param encoding - The encoding.
 * @param range - [min, max] for unorm encodings.
 * @returns The value.
 */
declare const decodeBlindValue: (bits: number, encoding: SogBlindEncoding, range: [number, number]) => number;
/**
 * The blind textures that store the tagged extra columns as the SOG file
 * they came from did: grouped by texture, fields in column order. A group
 * that no longer fits one texture's 4 bytes (a combined scene widened an
 * encoding) continues in the next.
 *
 * @param columns - The source's extra columns.
 * @returns The blind textures; empty when no column is tagged.
 */
declare const blindTexturesOf: (columns: readonly ExtraColumn[]) => SogBlindTexture[];
/**
 * A combined scene's extra columns, each with the blind origins of the inputs
 * merged (matched by name and type) to hold every input's values: encodings
 * widen (see {@link widerEncoding}), unorm ranges widen to their union, and
 * the first tagged input's texture is kept. An input whose column is untagged
 * or missing may hold any value of its type, so a column some input lacks a
 * tag for widens to u32 or f32. A column no input tags stays untagged.
 *
 * @param lists - Each input's extra columns.
 * @param columns - The combined scene's extra columns. Default: the first input's.
 * @returns The combined scene's extra columns, with merged origins.
 */
declare const combineBlindOrigins: (lists: readonly (readonly ExtraColumn[])[], columns?: readonly ExtraColumn[]) => readonly ExtraColumn[];
/**
 * Extra columns with the blind origins of `from` (matched by name and type)
 * attached, for columns rebuilt where origins cannot travel (a DataTable, a
 * PLY spill).
 *
 * @param columns - The rebuilt columns.
 * @param from - The columns carrying the origins.
 * @returns The rebuilt columns with origins.
 */
declare const attachBlindOrigins: (columns: readonly ExtraColumn[], from: readonly ExtraColumn[]) => readonly ExtraColumn[];
/**
 * The same source with its extra columns' blind origins taken from `columns`
 * (matched by name and type), for a source rebuilt from a DataTable, which
 * cannot carry them. Reads are untouched.
 *
 * @param source - The source.
 * @param columns - The extra columns carrying the origins.
 * @returns A source whose extra columns carry the origins.
 */
declare const withBlindOrigins: (source: ChunkSource, columns: readonly ExtraColumn[]) => ChunkSource;
export { BLIND_ENCODING_BYTES, blindTexturesOf, attachBlindOrigins, combineBlindOrigins, withBlindOrigins, blindFieldId, decodeBlindValue, encodeBlindValue, floatToHalfBits, halfBitsToFloat, integerEncodingFor, isBlindEncoding, isIntegerEncoding, type SogBlindEncoding, type SogBlindField, type SogBlindOrigin, type SogBlindTexture };
