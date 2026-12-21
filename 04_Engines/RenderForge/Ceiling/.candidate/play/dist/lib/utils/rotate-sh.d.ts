import type { Mat3 } from 'playcanvas';
/**
 * The 9x9 band-4 SH rotation matrix for a column-major rotation, as rows.
 *
 * @param rot - Column-major 3x3 rotation (Mat3 data).
 * @returns Row-major matrix rows, `sh4[i][j]`.
 */
declare const band4Matrix: (rot: Float32Array) => number[][];
declare class RotateSH {
    apply: (result: Float32Array | number[], src?: Float32Array | number[]) => void;
    constructor(mat: Mat3);
}
export { RotateSH, band4Matrix };
