import type { ChunkDataPool, ChunkSource } from '../chunk';
import type { ReadSource } from '../io/read';
/**
 * Read a binary glTF file containing one KHR_gaussian_splatting primitive.
 *
 * The JSON header is parsed eagerly, while accessor payloads remain in the
 * underlying file and are decoded by chunk or gathered row on demand. The
 * current writer emits one baked, identity-space primitive. Indexed point
 * primitives are supported; non-identity transforms on the Gaussian node
 * hierarchy, mesh instancing, and multiple Gaussian primitives are rejected
 * rather than being silently ignored.
 *
 * @param source - Seekable (or resident fallback) GLB data source.
 * @param pool - Pool whose chunk size controls the returned source.
 * @returns A lazy source exposing canonical splat-transform layers.
 * @ignore
 */
declare const readGlb: (source: ReadSource, pool: ChunkDataPool) => Promise<ChunkSource>;
export { readGlb };
