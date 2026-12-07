import * as T from 'three';

const ease = (start, stop, value) => {
  const t = T.MathUtils.clamp((value - start) / (stop - start), 0, 1);
  return t * t * (3 - 2 * t);
};

export function createTerrain(config) {
  const [width, depth] = config.size;
  const {segments, relief} = config.terrain;
  const [zoneX, zoneY, zoneZ] = config.integration.position;
  const phase = (config.seed % 997) / 97;
  const geometry = new T.PlaneGeometry(width, depth, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.attributes.position;
  const colors = new Float32Array(vertices.count * 3);
  const heights = new Float32Array(vertices.count);
  const meadow = new T.Color(config.terrain.meadow), shade = new T.Color(config.terrain.shade);
  const pathColor = new T.Color(config.terrain.path), color = new T.Color();
  const pathDistance = (x, z) => Math.abs(x - zoneX - (z - zoneZ) * .37 - Math.sin((z-zoneZ)*.11)*3.7);
  const zoneDistance = (x,z) => Math.hypot(x-zoneX,z-zoneZ);
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), z = vertices.getZ(i);
    const d = zoneDistance(x,z);
    const amplitude = ease(config.integration.radius + 1.1, 13, d);
    const hills = (.47*Math.sin(x*.078+phase)*Math.cos(z*.095) +
      .25*Math.cos(x*.15-z*.065+phase) + .17*Math.sin(z*.24+x*.22) + .07*Math.cos(x*.65-z*.51));
    const y = zoneY + amplitude * hills * relief;
    vertices.setY(i, y);
    heights[i] = y;
    const variance = .35 + .25*Math.sin(x*.185+z*.137+phase) + .14*Math.sin(x*.84-z*.72) + .08*Math.cos(z*2.2-x*1.54);
    const trail = (1-ease(.65, 1.9, pathDistance(x,z))) * (.78 + .12*Math.sin(z*1.8+x*.8));
    const ring = (1-ease(config.integration.radius+1,config.integration.radius+3.4,d)) * .46;
    color.copy(meadow).lerp(shade, variance).lerp(pathColor, Math.max(trail,ring));
    color.toArray(colors,i*3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({vertexColors:true,roughness:.96}));
  mesh.name = 'terrain';
  mesh.receiveShadow = true;

  function heightAt(x,z) {
    const u = T.MathUtils.clamp((x / width + .5) * segments,0,segments);
    const v = T.MathUtils.clamp((z / depth + .5) * segments,0,segments);
    const row = Math.min(Math.floor(v),segments-1), col = Math.min(Math.floor(u),segments-1);
    const s = u-col, t=v-row, i = row*(segments+1)+col;
    const a=heights[i], b=heights[i+segments+1], c=heights[i+segments+2], d=heights[i+1];
    return s+t <= 1 ? a*(1-s-t)+b*t+d*s : c*(s+t-1)+b*(1-s)+d*(1-t);
  }
  return {mesh,heightAt,pathDistance,zoneDistance};
}
