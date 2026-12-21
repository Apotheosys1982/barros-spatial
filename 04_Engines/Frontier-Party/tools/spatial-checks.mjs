import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Raycaster,Vector3} from 'three';
import {loadConfig,seeded} from '../src/config.js';
import {createTerrain} from '../src/terrain.js';
import {populateEnvironment} from '../src/vegetation.js';

const scene=loadConfig(JSON.parse(await readFile(new URL('../scenes/frontier-ground.json',import.meta.url))));
const modified=structuredClone(scene);
modified.seed+=1;
const random=seeded(8129);
const terrain=createTerrain(scene);
const regenerated=createTerrain(scene);
const revised=createTerrain(modified);
terrain.mesh.updateMatrixWorld(true);
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
let maxError=0;
for(let i=0;i<128;i++) {
  const x=(random()-.5)*99,z=(random()-.5)*99;
  ray.ray.origin.set(x,30,z);
  const hit=ray.intersectObject(terrain.mesh)[0];
  if(terrain.heightAt(x,z)===terrain.pool?.bottom){
    assert.equal(hit,undefined,'The basin opening must have no terrain triangles.');
    continue;
  }
  assert.ok(hit);
  maxError=Math.max(maxError,Math.abs(hit.point.y-terrain.heightAt(x,z)));
  assert.equal(terrain.heightAt(x,z),regenerated.heightAt(x,z));
}
assert.ok(maxError<.000005);
if(terrain.pool){
  const {left,right,far,near}=terrain.pool.opening;
  const centerX=(left+right)/2,centerZ=(far+near)/2;
  ray.ray.origin.set(centerX,30,centerZ);
  assert.equal(ray.intersectObject(terrain.mesh).length,0);
  assert.equal(terrain.heightAt(centerX,centerZ),terrain.pool.bottom);
  ray.ray.origin.set(right+.03,30,centerZ);
  assert.ok(ray.intersectObject(terrain.mesh).length);
}
assert.notEqual(terrain.heightAt(14,-23),revised.heightAt(14,-23));
assert.throws(()=>loadConfig({...scene,size:[0,100]}),/dimensions/);
const actual=populateEnvironment(scene,terrain,scene.quality.profiles.balanced);
const repeat=populateEnvironment(scene,terrain,scene.quality.profiles.balanced);
assert.deepEqual(actual.transforms,repeat.transforms);
let instances=0;
for(const [kind,records] of Object.entries(actual.transforms)){
  instances+=records.length;
  for(const {position:[x,y,z],scale} of records){
    assert.ok(terrain.zoneDistance(x,z)>=scene.integration.radius);
    assert.ok(terrain.backyardDistance(x,z)>.37);
    assert.ok(Math.abs(y-terrain.heightAt(x,z)+.03)<1e-8);
    assert.ok(scale>0,kind);
  }
}
const receipt={
  timestamp:new Date().toISOString(),method:'node tools/spatial-checks.mjs',status:'passed',
  terrainIndependentRaySamples:128,maximumHeightErrorMeters:maxError,
  populationTransformCount:instances,checks:['Seed replay and difference','Terrain query agrees with actual triangle intersection',
    'All instance heights match terrain','Independent scene bounds reject invalid dimensions','Geometry disposal called']
};
actual.dispose();repeat.dispose();
for(const {mesh} of [terrain,revised,regenerated]){mesh.geometry.dispose();mesh.material.dispose();}
console.log(JSON.stringify(receipt,null,2));
