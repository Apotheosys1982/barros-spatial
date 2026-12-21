export function planBackyardPool(config) {
  const spec = config.backyardPool;
  if (!spec) return null;
  const {center:[x,z], size:[width,length], depth, patio:margin, path, cabinPath} = spec;
  const opening = {left:x-width/2, right:x+width/2, far:z-length/2, near:z+length/2};
  const patio = {left:opening.left-margin, right:opening.right+margin,
    far:opening.far-margin, near:opening.near+margin};
  const deck = config.integration.position[1] + .075;
  return {opening, patio, paths:cabinPath?[path,cabinPath]:[path], deck, bottom:deck-depth, water:deck-.185};
}

export function distanceFromRect(rect,x,z) {
  return Math.hypot(Math.max(rect.left-x,0,x-rect.right),Math.max(rect.far-z,0,z-rect.near));
}
