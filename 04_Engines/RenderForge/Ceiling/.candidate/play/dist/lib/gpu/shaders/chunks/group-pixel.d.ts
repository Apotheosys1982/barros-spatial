/**
 * The opening of a per-pixel pass's `main` (workgroups of TILE_SIZE²
 * threads over the active group's tiles): returns for workgroups past the
 * group, then defines the thread's pixel in the group, `localPixelX` and
 * `localPixelY`, and its index in group-sized buffers, `pixelIdx`. Included
 * inside `main`, which takes `wgId` and `lid`.
 */
declare const groupPixel = "\n    if (wgId.x >= uniforms.groupTilesX || wgId.y >= uniforms.groupTilesY) { return; }\n    let localPixelX = wgId.x * TILE_SIZE + lid.x;\n    let localPixelY = wgId.y * TILE_SIZE + lid.y;\n    let pixelIdx = localPixelY * uniforms.groupTilesX * TILE_SIZE + localPixelX;\n";
export { groupPixel };
