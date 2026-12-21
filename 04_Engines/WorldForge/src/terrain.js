import {knobs} from './creator.js';
import {parkBounds} from './cat-park.js';
import * as T from 'three';
import {distanceFromRect,planBackyardPool} from './pool-site.js';

const ease = (start, stop, value) => {
  const t = T.MathUtils.clamp((value - start) / (stop - start), 0, 1);
  return t * t * (3 - 2 * t);
};

function gridAxis(size,segments,...edges) {
  const values=Array.from({length:segments+1},(_,i)=>Math.fround(size*(i/segments-.5)));
  return [...new Set([...values,...edges.map(Math.fround)])].sort((a,b)=>a-b);
}

function cellAt(axis,value) {
  let lower=0,upper=axis.length-1;
  while(upper-lower>1) {
    const middle=(upper+lower)>>1;
    if(value<axis[middle]) upper=middle;
    else lower=middle;
  }
  return lower;
}

export function createTerrain(config) {
  const [width, depth] = config.size;
  const {segments, relief} = config.terrain;
  const [zoneX, zoneY, zoneZ] = config.integration.position;
  const phase = (config.seed % 997) / 97;
  const pool = planBackyardPool(config);
  const xs = gridAxis(width,segments,...(pool?[pool.opening.left,pool.opening.right]:[]));
  const zs = gridAxis(depth,segments,...(pool?[pool.opening.far,pool.opening.near]:[]));
  const stride = xs.length;
  const geometry = new T.PlaneGeometry(width, depth, stride-1, zs.length-1);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.attributes.position;
  const colors = new Float32Array(vertices.count * 3);
  const heights = new Float32Array(vertices.count);
  const meadow = new T.Color(config.terrain.meadow), shade = new T.Color(config.terrain.shade);
  const pathColor = new T.Color(config.terrain.path), color = new T.Color();
  const pathDistance = (x, z) => Math.abs(x - zoneX - (z - zoneZ) * .37 - Math.sin((z-zoneZ)*.11)*3.7);
  const zoneDistance = (x,z) => Math.hypot(x-zoneX,z-zoneZ);
  const backyard=pool?[pool.patio,...pool.paths]:[];
  if(config.environment.catPark) backyard.push(parkBounds);
  function backyardDistance(x,z) {
    let distance=Infinity;
    for(const rect of backyard) distance=Math.min(distance,distanceFromRect(rect,x,z));
    return distance;
  }
  for (let i = 0; i < vertices.count; i++) {
    const x = xs[i%stride], z = zs[Math.floor(i/stride)];
    const d = zoneDistance(x,z);
    const backyard = backyardDistance(x,z);
    const amplitude = ease(config.integration.radius + 1.1, 13, d)*ease(1,3.7,backyard);
    const hills = (.47*Math.sin(x*.078+phase)*Math.cos(z*.095) +
      .25*Math.cos(x*.15-z*.065+phase) + .17*Math.sin(z*.24+x*.22) + .07*Math.cos(x*.65-z*.51));
    const y = zoneY + amplitude * hills * relief;
    vertices.setXYZ(i, x,y,z);
    heights[i] = y;
    const variance = .35 + .25*Math.sin(x*.185+z*.137+phase) + .14*Math.sin(x*.84-z*.72) + .08*Math.cos(z*2.2-x*1.54);
    const trail = (1-ease(.65, 1.9, pathDistance(x,z))) * (.78 + .12*Math.sin(z*1.8+x*.8));
    const ring = (1-ease(config.integration.radius+1,config.integration.radius+3.4,d)) * .46;
    const terrace = (1-ease(.1,1.8,backyard))*.38;
    color.copy(meadow).lerp(shade, variance).lerp(pathColor, Math.max(trail,ring,terrace));
    color.toArray(colors,i*3);
  }
  if (pool) {
    const indices=[];
    for(let row=0;row<zs.length-1;row++) for(let col=0;col<stride-1;col++){
      if(distanceFromRect(pool.opening,(xs[col]+xs[col+1])/2,(zs[row]+zs[row+1])/2)===0) continue;
      const a=row*stride+col, b=a+stride;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
    geometry.setIndex(indices);
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({vertexColors:true,roughness:.96}));
  // Fine, tileable turf variation keeps the open lawn readable at paw height.
  if(config.environment.catPark){
    const side=256,data=new Uint8Array(side*side*4);
    let seed=config.seed;
    for(let i=0;i<side*side;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const v=(seed>>>24)/255;
      const brightness=197+56*v;
      data.set([brightness-9,brightness,brightness-15,255],i*4);
    }
    const turf=new T.DataTexture(data,side,side);
    turf.wrapS=turf.wrapT=T.RepeatWrapping;
    turf.repeat.set(width/4,depth/4);
    turf.generateMipmaps=true;
    turf.minFilter=T.LinearMipmapLinearFilter;
    turf.magFilter=T.LinearFilter;
    turf.anisotropy=4;
    turf.needsUpdate=true;
    mesh.material.map=turf;
    mesh.material.onBeforeCompile=s=>{
      s.uniforms.fgGrass=knobs.grass;
      s.fragmentShader='uniform float fgGrass;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float patchTone=sin(vMapUv.x*2.4+sin(vMapUv.y*3.1))*sin(vMapUv.y*1.75+vMapUv.x*.92);
        diffuseColor.rgb*=1.+fgGrass*patchTone*vec3(.105,.066,.04);`);
    };
  }
  mesh.name = 'terrain';
  mesh.receiveShadow = true;

  function heightAt(x,z) {
    if(pool && distanceFromRect(pool.opening,x,z)===0) return pool.bottom;
    let row,col,s,t;
    if(pool) {
      col=cellAt(xs,x);
      row=cellAt(zs,z);
      s=T.MathUtils.clamp((x-xs[col])/(xs[col+1]-xs[col]),0,1);
      t=T.MathUtils.clamp((z-zs[row])/(zs[row+1]-zs[row]),0,1);
    } else {
      const u=T.MathUtils.clamp((x/width+.5)*segments,0,segments);
      const v=T.MathUtils.clamp((z/depth+.5)*segments,0,segments);
      row=Math.min(Math.floor(v),segments-1);
      col=Math.min(Math.floor(u),segments-1);
      s=u-col;
      t=v-row;
    }
    const i=row*stride+col;
    const a=heights[i], b=heights[i+stride], c=heights[i+stride+1], d=heights[i+1];
    return s+t <= 1 ? a*(1-s-t)+b*t+d*s : c*(s+t-1)+b*(1-s)+d*(1-t);
  }
  return {mesh,heightAt,pathDistance,zoneDistance,backyardDistance,pool};
}
