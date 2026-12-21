import { DataTable } from './data-table';
/**
 * The table with its `opacity` logit taken from `opacity_linear`, which wins over
 * it, when it has that column (see `opacityToLogit`: opacity above 1 clamps), for
 * writers whose format stores only the logit. Returns the table itself otherwise.
 *
 * @param dataTable - The table to write.
 * @returns A table whose `opacity` agrees with its true opacity, without `opacity_linear`.
 */
declare const withOpacityLogit: (dataTable: DataTable) => DataTable;
export { withOpacityLogit };
