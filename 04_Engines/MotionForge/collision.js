const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const EPS = 0.000001;

function solidBounds(solid) {
  if (solid.type === 'cylinder') {
    return [[solid.x-solid.radius, solid.bottom, solid.z-solid.radius],
      [solid.x+solid.radius, solid.top, solid.z+solid.radius]];
  }
  return [solid.min, solid.max];
}

function planarDistance(solid, x, z) {
  if (solid.type === 'cylinder') return Math.max(0, Math.hypot(x-solid.x,z-solid.z)-solid.radius);
  return Math.hypot(x-clamp(x,solid.min[0],solid.max[0]),z-clamp(z,solid.min[2],solid.max[2]));
}

function contact(solid, x, y, z, height, radius) {
  const [min,max] = solidBounds(solid);
  const vertical = Math.max(min[1]-(y+height-radius),y+radius-max[1],0);
  if (vertical >= radius-EPS) return null;
  const reach = Math.sqrt(radius*radius-vertical*vertical);
  if (solid.type==='cylinder') {
    const dx=x-solid.x, dz=z-solid.z, gap=Math.hypot(dx,dz);
    if (gap >= solid.radius+reach-EPS) return null;
    return {nx:gap>EPS?dx/gap:1,nz:gap>EPS?dz/gap:0,depth:solid.radius+reach-gap,top:max[1]};
  }
  const dx=x-clamp(x,min[0],max[0]), dz=z-clamp(z,min[2],max[2]), gap=Math.hypot(dx,dz);
  if (gap >= reach-EPS) return null;
  if (gap>EPS) return {nx:dx/gap,nz:dz/gap,depth:reach-gap,top:max[1]};
  const faces = [[x-min[0],-1,0],[max[0]-x,1,0],[z-min[2],0,-1],[max[2]-z,0,1]];
  const [distance,nx,nz]=faces.reduce((best,face)=>face[0]<best[0]?face:best);
  return {nx,nz,depth:reach+distance,top:max[1]};
}

function segmentBox(start, end, min, max, radius) {
  let enter=0, leave=1;
  for(let axis=0;axis<3;axis++){
    const delta=end[axis]-start[axis], lo=min[axis]-radius, hi=max[axis]+radius;
    if(Math.abs(delta)<EPS){
      if(start[axis]<lo||start[axis]>hi) return null;
      continue;
    }
    const a=(lo-start[axis])/delta, b=(hi-start[axis])/delta;
    enter=Math.max(enter,Math.min(a,b));
    leave=Math.min(leave,Math.max(a,b));
    if(enter>leave) return null;
  }
  return enter;
}

export function createCollisionWorld({heightAt, size, cellSize=6}) {
  const registry=new Map(), grid=new Map();
  const key=(x,z)=>`${x},${z}`;
  const index=value=>Math.floor(value/cellSize);
  function insert(solid) {
    const [min,max]=solidBounds(solid);
    const cells=[];
    for(let a=index(min[0]);a<=index(max[0]);a++) for(let b=index(min[2]);b<=index(max[2]);b++){
      const id=key(a,b);
      if(!grid.has(id)) grid.set(id,new Set());
      grid.get(id).add(solid);
      cells.push(id);
    }
    registry.set(solid.id,{solid,cells});
  }
  function remove(id) {
    const record=registry.get(id);
    if(!record) return false;
    for(const cell of record.cells){
      const bucket=grid.get(cell);
      bucket.delete(record.solid);
      if(!bucket.size) grid.delete(cell);
    }
    registry.delete(id);
    return true;
  }
  function query(x,z,padding) {
    return queryRect(x-padding,z-padding,x+padding,z+padding);
  }
  function queryRect(x0,z0,x1,z1) {
    const candidates=new Set();
    // Long camera sweeps may cover many empty cells.
    if((index(x1)-index(x0)+1)*(index(z1)-index(z0)+1)>Math.max(16,registry.size*2)) {
      return [...registry.values()].map(record=>record.solid);
    }
    for(let a=index(x0);a<=index(x1);a++) for(let b=index(z0);b<=index(z1);b++){
      for(const solid of grid.get(key(a,b))??[]) candidates.add(solid);
    }
    return candidates;
  }
  function contacts(x,y,z,height,radius) {
    return [...query(x,z,radius)].map(solid=>contact(solid,x,y,z,height,radius)).filter(Boolean);
  }
  return {
    heightAt,size,contacts,
    register(input) {
      const solid=structuredClone(input);
      if(!solid.id || (solid.type!=='box' && solid.type!=='cylinder')) throw new Error('Register a named box or cylinder.');
      if(solid.type==='cylinder'&&(!Number.isFinite(solid.radius)||solid.radius<=0)) throw new Error('Cylinder needs a positive radius.');
      const [min,max]=solidBounds(solid);
      if(min?.length!==3 || max?.length!==3 || !min.every((v,i)=>Number.isFinite(v)&&Number.isFinite(max[i])&&v<max[i])) {
        throw new Error('Solid bounds must be finite and ordered.');
      }
      if(max[0]-min[0]>500||max[2]-min[2]>500) throw new Error('Solid footprint exceeds 500 meters.');
      remove(solid.id);
      insert(solid);
    },
    remove,ids:()=>[...registry.keys()],
    floor(x,z,ceiling,radius) {
      let floor=heightAt(x,z);
      for(const solid of query(x,z,radius)){
        const max=solidBounds(solid)[1][1];
        if(max<=ceiling+EPS && max>floor && planarDistance(solid,x,z)<radius) floor=max;
      }
      return floor;
    },
    ceiling(x,z,bottom,top,radius) {
      let roof=Infinity;
      for(const solid of query(x,z,radius)){
        const min=solidBounds(solid)[0][1];
        if(min>=bottom-EPS && min<=top && planarDistance(solid,x,z)<radius) roof=Math.min(roof,min);
      }
      return roof;
    },
    obstruct(start,end,radius) {
      let fraction=1;
      const candidates=queryRect(Math.min(start[0],end[0])-radius,Math.min(start[2],end[2])-radius,
        Math.max(start[0],end[0])+radius,Math.max(start[2],end[2])+radius);
      for(const solid of candidates){
        const [min,max]=solidBounds(solid);
        const hit=segmentBox(start,end,min,max,radius);
        if(hit!==null) fraction=Math.min(fraction,Math.max(0,hit-0.01));
      }
      const distance=Math.hypot(...end.map((value,i)=>value-start[i]));
      const steps=Math.min(256,Math.max(1,Math.ceil(distance/.16)));
      for(let i=1;i<=steps && i/steps<fraction;i++){
        const t=i/steps, x=start[0]+(end[0]-start[0])*t, z=start[2]+(end[2]-start[2])*t;
        if(start[1]+(end[1]-start[1])*t-radius<heightAt(x,z)){fraction=(i-1)/steps;break;}
      }
      return fraction;
    }
  };
}
