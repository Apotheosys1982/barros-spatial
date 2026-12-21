import assert from 'node:assert/strict';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {createPoolStunts} from '../src/pool-stunts.js';
import {createBackyardPool} from '../src/pool.js';
import {createCabin} from '../src/cabin.js';
import {createCatPark} from '../src/cat-park.js';
import {createTerrain} from '../src/terrain.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';

const config=JSON.parse(await readFile(new URL('../scenes/frontier-ground.json',import.meta.url),'utf8'));
const terrain=createTerrain(config), site=terrain.pool;
const collision=createCollisionWorld({heightAt:terrain.heightAt,size:config.size,liquid:site});
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},
})})};
const pool=createBackyardPool(site), stunts=createPoolStunts(site,{terrace:true});
const {model}=createCabin({backDoor:true,modern:true});
const park=createCatPark(collision);
// Scan exposed, almost-coplanar upward faces. Spatial bins keep batched playground
// geometry from being raycast in full for every sample.
function audit(root,[left,right,far,near,low,high]){
  root.updateMatrixWorld(true);
  const bins=new Map(),pairs=new Map();
  const cell=.25, grid=x=>Math.floor(x/cell), key=(x,z)=>x+':'+z;
  const verts=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.material.transparent)return;
    const {position,color}=mesh.geometry.attributes, index=mesh.geometry.index;
    for(let i=0;i<(index?.count??position.count);i+=3){
      verts.forEach((p,j)=>p.fromBufferAttribute(position,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));
      const [a,b,c]=verts, minY=Math.min(a.y,b.y,c.y), maxY=Math.max(a.y,b.y,c.y);
      if(minY<low||maxY>high||maxY-minY>.0025)continue;
      const denominator=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
      if(denominator>=-1e-8)continue;
      const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x);
      const z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z);
      if(x0>right||x1<left||z0>near||z1<far)continue;
      const shade=color?new T.Color().fromBufferAttribute(color,index?index.getX(i):i).getHexString():null;
      const entry={a:a.clone(),b:b.clone(),c:c.clone(),denominator,
        name:mesh.name||(shade?'Playground #'+shade:mesh.type)};
      for(let x=grid(Math.max(x0,left));x<=grid(Math.min(x1,right));x++){
        for(let z=grid(Math.max(z0,far));z<=grid(Math.min(z1,near));z++){
          const k=key(x,z);
          if(!bins.has(k))bins.set(k,[]);
          bins.get(k).push(entry);
        }
      }
    }
  });
  for(let x=left+.0121;x<right;x+=.041){
    for(let z=far+.0243;z<near;z+=.037){
      const hits=[];
      for(const {a,b,c,denominator:d,name} of bins.get(key(grid(x),grid(z)))??[]){
        const u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/d;
        const v=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/d, w=1-u-v;
        if(Math.min(u,v,w)>1e-6)hits.push({name,y:u*a.y+v*b.y+w*c.y});
      }
      hits.sort((a,b)=>b.y-a.y);
      const first=hits[0];
      for(const second of hits.slice(1)){
        if(first.y-second.y>=.006)break;
        const k=[first.name,second.name].sort().join(' <> ');
        const hit=pairs.get(k);
        if(hit)hit.count++;
        else pairs.set(k,{count:1,sample:[x,first.y,z]});
      }
    }
  }
  return Object.fromEntries(pairs);
}
const poolArea=new T.Group();
poolArea.add(pool.root,stunts.root);
const terrace=new T.Group();
terrace.add(model,stunts.slide);
const results={
  terrace:audit(terrace,[-3.95,4.37,-4.15,4.05,3.115,4.10]),
  pool:audit(poolArea,[-6.7,6.7,-16.6,-3.75,-.46,3.25]),
  playground:audit(park.group,[-26.75,-5.45,-3.45,5.74,.020,4.38]),
};
for(const [area,overlaps] of Object.entries(results)){
  assert.deepEqual(overlaps,{},area+' has overlapping, nearly coplanar top faces');
}
console.log(JSON.stringify({passed:true,results},null,2));
