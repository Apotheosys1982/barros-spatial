export function disposeTree(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.isInstancedMesh) node.dispose();
    for (const material of [].concat(node.material ?? [])) materials.add(material);
  });
  for (const material of materials) {
    for (const property of Object.values(material)) if (property?.isTexture) textures.add(property);
    material.dispose();
  }
  for (const texture of textures) {
    texture.dispose();
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) texture.image.close();
  }
  for (const geometry of geometries) geometry.dispose();
  return {geometries: geometries.size, materials: materials.size, textures: textures.size};
}
