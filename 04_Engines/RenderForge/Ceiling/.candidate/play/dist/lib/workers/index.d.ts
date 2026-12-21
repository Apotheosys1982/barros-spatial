import type { TypedArray } from '../data-table/data-table';
import type { QuantizedColumns } from '../spatial/quantize-1d-core';
import { WorkerQueue } from './worker-queue';
/**
 * Typed client wrappers around WorkerQueue tasks. These own the marshalling
 * between caller types and the transferable shapes the worker protocol uses,
 * keeping call sites one-liners.
 */
/**
 * quantize1d over raw named columns, preferring a worker thread.
 *
 * @param columns - Input columns pooled into 1D.
 * @param k - Number of codebook entries.
 * @param alpha - Density weight exponent.
 * @param gamma - Importance exponent (bin weight also scaled by exp(gamma * value)).
 * @returns Centroids (k Float32 codebook) and per-column Uint8 labels.
 * @ignore
 */
declare const runQuantize1dColumns: (columns: {
    name: string;
    data: TypedArray;
}[], k?: number, alpha?: number, gamma?: number) => Promise<QuantizedColumns>;
/**
 * Lossless WebP encode, preferring a worker thread.
 *
 * @param rgba - RGBA pixel data. Transferred: unusable after this call.
 * @param width - Image width in pixels.
 * @param height - Image height in pixels.
 * @param effort - Lossless compression effort 0–9; the codec's default when omitted.
 * @returns The encoded WebP data.
 * @ignore
 */
declare const runEncodeWebp: (rgba: Uint8Array, width: number, height: number, effort?: number) => Promise<Uint8Array>;
export { WorkerQueue, runQuantize1dColumns, runEncodeWebp };
