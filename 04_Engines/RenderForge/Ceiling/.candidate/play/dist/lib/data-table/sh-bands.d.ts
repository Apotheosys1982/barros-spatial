import { DataTable } from './data-table';
declare const shRestNames: string[];
/**
 * Determines how many SH bands (0-4) the DataTable contains beyond the DC
 * term. Detection assumes the channel-major layout used throughout the
 * codebase: N coefficients per channel, 3 channels, stored as
 * `f_rest_0`..`f_rest_(3N-1)`.
 *
 * - 0 bands: no `f_rest_*` columns
 * - 1 band : `f_rest_0`..`f_rest_8`   (9 coeffs)
 * - 2 bands: `f_rest_0`..`f_rest_23`  (24 coeffs)
 * - 3 bands: `f_rest_0`..`f_rest_44`  (45 coeffs)
 * - 4 bands: `f_rest_0`..`f_rest_71`  (72 coeffs)
 *
 * @param dataTable - The DataTable to inspect.
 * @returns The number of SH bands (0-4).
 */
declare const getSHBands: (dataTable: DataTable) => number;
/**
 * The table with at most `bands` SH bands: higher-band coefficients are dropped
 * and the kept ones renamed to their channel-major positions for the smaller
 * band count. Returns the table itself when it has no more than `bands`.
 *
 * @param dataTable - The DataTable to reduce.
 * @param bands - The most SH bands to keep (0-3).
 * @returns A DataTable sharing the kept columns' data.
 */
declare const keepSHBands: (dataTable: DataTable, bands: number) => DataTable;
export { getSHBands, keepSHBands, shRestNames };
