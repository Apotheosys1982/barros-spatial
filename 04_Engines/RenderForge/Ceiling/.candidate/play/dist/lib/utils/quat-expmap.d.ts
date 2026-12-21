/**
 * 24-bit quaternion quantization via the exponential map (SOG v3 rotations).
 *
 * A unit quaternion with `w >= 0` (negate otherwise: `q` and `-q` are the same
 * rotation) is mapped to `p = (2/π)·θ·v/|v|`, where `θ = atan2(|v|, w)` is half
 * the rotation angle and `v = (x, y, z)`. `p` lies in the unit ball, and each
 * component is stored in one byte on a mid-tread lattice `(b − 128)/127`, so
 * the identity rotation round-trips exactly. The three bytes are stored in the
 * RGB of `quats.webp`.
 *
 * Measured over 2M uniform random rotations: max error 1.20°, RMS 0.62° — better
 * than SOG v2's smallest-three as shipped (2.03° / 0.71°) in one byte less.
 * See https://marc-b-reynolds.github.io/quaternions/2017/05/02/QuatQuantPart1.html
 */
/**
 * Encode a quaternion (any length, any sign) into three exp-map bytes.
 *
 * @param w - Scalar component.
 * @param x - Vector x component.
 * @param y - Vector y component.
 * @param z - Vector z component.
 * @param out - Destination for the three bytes.
 * @param offset - Index of the first byte in `out`.
 */
declare const encodeQuatExpMap: (w: number, x: number, y: number, z: number, out: Uint8Array, offset: number) => void;
/**
 * Decode three exp-map bytes into a unit quaternion `[w, x, y, z]`.
 *
 * @param a - Byte for p.x.
 * @param b - Byte for p.y.
 * @param c - Byte for p.z.
 * @param out - Destination for `[w, x, y, z]`.
 * @param offset - Index of `w` in `out`.
 */
declare const decodeQuatExpMap: (a: number, b: number, c: number, out: Float32Array, offset: number) => void;
export { encodeQuatExpMap, decodeQuatExpMap };
