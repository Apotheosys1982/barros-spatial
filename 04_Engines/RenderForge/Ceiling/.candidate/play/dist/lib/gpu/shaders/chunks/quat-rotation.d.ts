/**
 * Quaternion → 3×3 rotation matrix, with early-out on zero-length quat.
 *
 * Reads:   rotW, rotX, rotY, rotZ (raw input quat components from the
 *          splat decode)
 * Defines: rot00..rot22 (rotation matrix entries, row-major)
 * Returns: early via writeInvalid + return if the quaternion has zero
 *          length (degenerate splat)
 *
 * Normalises the quaternion first so the rotation matrix is orthonormal
 * even if the upstream data stored an unnormalised quat.
 */
declare const quatRotation = "\n    let qlen2 = rotW * rotW + rotX * rotX + rotY * rotY + rotZ * rotZ;\n    if (qlen2 == 0.0) { writeInvalid(i); return; }\n    let invQ = inverseSqrt(qlen2);\n    let qw = rotW * invQ;\n    let qx = rotX * invQ;\n    let qy = rotY * invQ;\n    let qz = rotZ * invQ;\n\n    let xx = qx * qx; let yy = qy * qy; let zz = qz * qz;\n    let xy = qx * qy; let xzq = qx * qz; let yz = qy * qz;\n    let wxq = qw * qx; let wy_ = qw * qy; let wzq = qw * qz;\n    let rot00 = 1.0 - 2.0 * (yy + zz);\n    let rot01 = 2.0 * (xy - wzq);\n    let rot02 = 2.0 * (xzq + wy_);\n    let rot10 = 2.0 * (xy + wzq);\n    let rot11 = 1.0 - 2.0 * (xx + zz);\n    let rot12 = 2.0 * (yz - wxq);\n    let rot20 = 2.0 * (xzq - wy_);\n    let rot21 = 2.0 * (yz + wxq);\n    let rot22 = 1.0 - 2.0 * (xx + yy);\n";
export { quatRotation };
