const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const EPS = 0.000001;

// A ramp is an oriented slab with a linearly varying elevation.
function rampCoordinates(solid,x,z){
  const {start,u,v,length,half}=solid;
  const dx=x-start[0],dz=z-start[2];
  const along=dx*u[0]+dz*u[1], across=dx*v[0]+dz*v[1];
  const top=start[1]+solid.rise*clamp(along/length,0,1);
  return {along,across,top,gap:Math.hypot(Math.max(-along,0,along-length),Math.max(Math.abs(across)-half,0))};
}
function solidBounds(solid) {
  if(solid.type==='ramp') return solid.bounds;
  if (solid.type === 'cylinder') {
    return [[solid.x-solid.radius, solid.bottom, solid.z-solid.radius],
      [solid.x+solid.radius, solid.top, solid.z+solid.radius]];
  }
  return [solid.min, solid.max];
}

function planarDistance(solid, x, z) {
  if(solid.type==='ramp')return rampCoordinates(solid,x,z).gap;
  if (solid.type === 'cylinder') return Math.max(0, Math.hypot(x-solid.x,z-solid.z)-solid.radius);
  return Math.hypot(x-clamp(x,solid.min[0],solid.max[0]),z-clamp(z,solid.min[2],solid.max[2]));
}

function contact(solid, x, y, z, height, radius) {
  if(solid.type==='ramp'){
    const {along,across,top,gap}=rampCoordinates(solid,x,z);
    const vertical=Math.max(top-solid.thickness-(y+height-radius),y+radius-top,0);
    if(vertical>=radius-EPS)return null;
    const reach=Math.sqrt(radius*radius-vertical*vertical);
    if(gap>=reach-EPS)return null;
    const da=along-clamp(along,0,solid.length),dc=across-clamp(across,-solid.half,solid.half);
    if(gap>EPS)return {nx:(da*solid.u[0]+dc*solid.v[0])/gap,nz:(da*solid.u[1]+dc*solid.v[1])/gap,depth:reach-gap,top};
    const edge=[[along,-1,0],[solid.length-along,1,0],[across+solid.half,0,-1],[solid.half-across,0,1]]
      .reduce((a,b)=>a[0]<b[0]?a:b);
    return {nx:edge[1]*solid.u[0]+edge[2]*solid.v[0],nz:edge[1]*solid.u[1]+edge[2]*solid.v[1],depth:reach+edge[0],top};
  }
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

export function createCollisionWorld({heightAt, size, liquid=null, cellSize=6}) {
  const registry=new Map(), grid=new Map(), surfaces=new Map();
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
    return [...query(x,z,radius)].map(solid=>{const hit=contact(solid,x,y,z,height,radius);return hit&&{...hit,id:solid.id};}).filter(Boolean);
  }
  function upperBodyContacts(x,y,z,height,radius){
    const hits=[];
    for(const solid of query(x,z,radius)){
      // The foot capsule resolves inclined and shallow walking surfaces.
      // The extra shape guards against full upright objects and foliage trunks.
      if(!solid.upperBodyBarrier)continue;
      const hit=contact(solid,x,y,z,height,radius);
      if(hit)hits.push({...hit,id:solid.id});
    }
    return hits;
  }
  function climbGrip(x,y,z,height,radius,dx,dz,extra=.15,minRise=.045) {
    const reach=radius+extra;
    let best=null, approach=.28;
    for(const solid of query(x,z,reach)){
      if(!solid.climbable) continue;
      const hit=contact(solid,x,y,z,height,reach);
      if(!hit||hit.top<=y+minRise) continue;
      if(solid.climbNormal&&hit.nx*solid.climbNormal[0]+hit.nz*solid.climbNormal[1]<.69) continue;
      const dot=-(hit.nx*dx+hit.nz*dz);
      if(dot<=approach) continue;
      const roof=surfaces.get(solid.surfaceId);
      const projection=radius+.23;
      const crest=Math.max(hit.top,roof?.(x,z)??-Infinity,
        roof?.(x-hit.nx*projection,z-hit.nz*projection)??-Infinity);
      best={id:solid.id,nx:hit.nx,nz:hit.nz,top:crest};
      approach=dot;
    }
    return best;
  }
  return {
    heightAt,size,contacts,upperBodyContacts,climbGrip,
    rampSupport(x,z,radius){
      let y=-Infinity;
      for(const solid of query(x,z,radius)){
        if(solid.type!=='ramp')continue;
        const at=rampCoordinates(solid,x,z);
        if(at.gap<radius)y=Math.max(y,at.top);
      }
      return y;
    },
    climbNearby(x,y,z,height,radius,yaw){
      for(const offset of [0,-.43,.43,-.78,.78]){
        const angle=yaw+offset;
        const grip=climbGrip(x,y,z,height,radius,-Math.sin(angle),-Math.cos(angle),.58,.57);
        if(grip)return grip;
      }
      return null;
    },
    waterAt(x,z) {
      const box=liquid?.opening;
      return box&&x>box.left&&x<box.right&&z>box.far&&z<box.near?liquid.water:null;
    },
    registerSurface(id,sample){surfaces.set(id,sample);},
    removeSurface(id){surfaces.delete(id);},
    overlaps(solid,position,height,radius) {
      return Boolean(contact(solid,...position,height,radius));
    },
    register(input) {
      const solid=structuredClone(input);
      if(!solid.id || (!['box','cylinder','ramp'].includes(solid.type))) throw new Error('Register a named box, cylinder or ramp.');
      if(solid.type==='cylinder'&&(!Number.isFinite(solid.radius)||solid.radius<=0)) throw new Error('Cylinder needs a positive radius.');
      if(solid.type==='ramp'){
        const {start,end,half,thickness}=solid;
        const length=Math.hypot(end[0]-start[0],end[2]-start[2]);
        if(!Number.isFinite(length)||length<EPS||!(half>0)||!(thickness>0))throw new Error('Invalid ramp dimensions.');
        Object.assign(solid,{length,rise:end[1]-start[1],climbable:false,
          u:[(end[0]-start[0])/length,(end[2]-start[2])/length]});
        solid.v=[-solid.u[1],solid.u[0]];
        const extent=[Math.abs(solid.v[0])*half,0,Math.abs(solid.v[1])*half];
        solid.bounds=[start.map((d,i)=>Math.min(d,end[i])-extent[i]-(i===1?thickness:0)),
          start.map((d,i)=>Math.max(d,end[i])+extent[i])];
      }
      const [min,max]=solidBounds(solid);
      if(min?.length!==3 || max?.length!==3 || !min.every((v,i)=>Number.isFinite(v)&&Number.isFinite(max[i])&&v<max[i])) {
        throw new Error('Solid bounds must be finite and ordered.');
      }
      if(max[0]-min[0]>500||max[2]-min[2]>500) throw new Error('Solid footprint exceeds 500 meters.');
      solid.upperBodyBarrier=solid.upperBodyBarrier??(solid.type!=='ramp'&&max[1]-min[1]>.50);
      remove(solid.id);
      insert(solid);
    },
    remove,ids:()=>[...registry.keys()],
    floor(x,z,ceiling,radius,surfaceRise=0) {
      let floor=heightAt(x,z);
      for(const sample of surfaces.values()){
        const top=sample(x,z);
        if(top!==null && top<=ceiling+surfaceRise+EPS && top>floor) floor=top;
      }
      for(const solid of query(x,z,radius)){
        if(solid.type==='ramp'){
          const at=rampCoordinates(solid,x,z);
          if(at.gap<radius&&at.top<=ceiling+surfaceRise+EPS&&at.top>floor)floor=at.top;
          continue;
        }
        const max=solidBounds(solid)[1][1];
        if(max<=ceiling+EPS && max>floor && planarDistance(solid,x,z)<radius) floor=max;
      }
      return floor;
    },
    ceiling(x,z,bottom,top,radius) {
      let roof=Infinity;
      for(const solid of query(x,z,radius)){
        const min=solid.type==='ramp'?rampCoordinates(solid,x,z).top-solid.thickness:solidBounds(solid)[0][1];
        if(min>=bottom-EPS && min<=top && planarDistance(solid,x,z)<radius) roof=Math.min(roof,min);
      }
      return roof;
    },
    obstruct(start,end,radius) {
      let fraction=1;
      const candidates=queryRect(Math.min(start[0],end[0])-radius,Math.min(start[2],end[2])-radius,
        Math.max(start[0],end[0])+radius,Math.max(start[2],end[2])+radius);
      for(const solid of candidates){
        if(solid.type==='ramp'){
          const convert=([x,y,z])=>{
            const dx=x-solid.start[0],dz=z-solid.start[2];
            const along=dx*solid.u[0]+dz*solid.u[1];
            return [along,y-solid.start[1]-solid.rise*along/solid.length,dx*solid.v[0]+dz*solid.v[1]];
          };
          const hit=segmentBox(convert(start),convert(end),[0,-solid.thickness,-solid.half],
            [solid.length,0,solid.half],radius);
          if(hit!==null)fraction=Math.min(fraction,Math.max(0,hit-.01));
          continue;
        }
        const [min,max]=solidBounds(solid);
        const hit=segmentBox(start,end,min,max,radius);
        if(hit!==null) fraction=Math.min(fraction,Math.max(0,hit-0.01));
      }
      const distance=Math.hypot(...end.map((value,i)=>value-start[i]));
      const steps=Math.min(256,Math.max(1,Math.ceil(distance/.16)));
      for(let i=1;i<=steps && i/steps<fraction;i++){
        const t=i/steps, x=start[0]+(end[0]-start[0])*t, z=start[2]+(end[2]-start[2])*t;
        const y=start[1]+(end[1]-start[1])*t;
        if(y-radius<heightAt(x,z)){fraction=(i-1)/steps;break;}
        for(const sample of surfaces.values()){
          const top=sample(x,z);
          if(top!==null && Math.abs(y-top+.07)<radius+.09){fraction=(i-1)/steps;break;}
        }
      }
      return fraction;
    }
  };
}
