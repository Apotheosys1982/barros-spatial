/**
 * Orthographic Jacobian + 2D covariance: the projection is linear, so
 * J = diag(focalX, focalY) on the camera's x and y axes and cov = J·Σ·Jᵀ
 * keeps only the scaled upper-left 2×2 of the camera-space covariance.
 *
 * Reads:   c00, c01, c11, uniforms.focalX, uniforms.focalY
 * Defines: cov00, cov01, cov11 (all var, so later dilation steps can add to them)
 */
declare const jacobianOrtho = "\n    var cov00 = uniforms.focalX * uniforms.focalX * c00;\n    var cov01 = uniforms.focalX * uniforms.focalY * c01;\n    var cov11 = uniforms.focalY * uniforms.focalY * c11;\n";
export { jacobianOrtho };
