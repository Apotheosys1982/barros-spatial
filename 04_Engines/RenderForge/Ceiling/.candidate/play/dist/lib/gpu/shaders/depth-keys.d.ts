/**
 * WGSL helper shared by the depth-key and project passes: maps an f32 to a
 * u32 that sorts unsigned in the float's numeric order (the sign bit of
 * non-negative values flipped, every bit of negative ones).
 */
declare const sortableKeyWgsl = "\nfn sortableKey(v: f32) -> u32 {\n    let bits = bitcast<u32>(v);\n    return select(bits ^ 0x80000000u, ~bits, (bits & 0x80000000u) != 0u);\n}\n";
/**
 * Depth sort keys for the scene rasterizer's streamed tier: one thread per
 * gaussian, reading its centre from the resident position layer and
 * writing a u32 key at its index, whose unsigned order is the front-to-back
 * order of the streamed-cpu tier's CPU sort.
 *
 * - pinhole and ortho: camera-space depth `forward · (p − eye)`;
 * - equirect, or a radial sort: distance squared (monotone in the distance).
 *
 * Gaussians behind the near plane get the largest key and sort to the
 * tail; the visible ones are counted into `visibleCount`, so a caller
 * streaming attributes in sorted order can stop at the last visible one.
 * The near tests are the project shader's, so the two agree. A stable radix
 * sort over these keys with identity payload breaks ties by index, exactly
 * as the CPU sort does by row.
 *
 * Bindings: 0 uniforms; 1 sortKeys (read_write), one key per gaussian;
 * 2 visibleCount (read_write), a single u32 the caller zeroes first;
 * 3 position (xyz per gaussian).
 *
 * @returns WGSL source.
 */
declare const depthKeysWgsl: () => string;
export { depthKeysWgsl, sortableKeyWgsl };
