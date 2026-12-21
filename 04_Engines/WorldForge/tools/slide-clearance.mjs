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
import {makeTube,bore,shell} from '../src/tube.js';
const tube=makeTube(new T.Scene(),terrain);
const deck=new T.Group();deck.add(model,stunts.root,pool.root,tube.group);deck.updateMatrixWorld(true);
const chute=stunts.slide.getObjectByName('Curved slide chute');
const ray=new T.Raycaster(),p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
const points=tube.curve.getSpacedPoints(400);
const hits={};
deck.traverseVisible(m=>{
 if(!m.isMesh||m.isInstancedMesh||m===chute||/bore|shell|Rolled|flange/.test(m.name))return;
 const v=m.geometry.attributes.position;
 for(let i=0;i<v.count;i++){
   p.fromBufferAttribute(v,i).applyMatrix4(m.matrixWorld);
   if(p.y<.4||p.z>-2.36)continue;
   if(p.x>-1&&p.x<2.3&&p.z<-3.68&&p.z>-7.2){
     ray.set(a.set(p.x,7,p.z),b.set(0,-1,0));
     const hit=ray.intersectObject(chute,false)[0];
     if(hit&&p.y>hit.point.y-.012&&p.y<hit.point.y+.45)hits[m.name]=Math.max(hits[m.name]??-1,p.y-hit.point.y);
   }
   if(p.x<-1&&p.x>-6){
     const gap=Math.min(...points.map(q=>p.distanceTo(q)))-shell;
     if(gap<.01)hits['tube '+m.name]=Math.min(hits['tube '+m.name]??1,gap);
   }
 }
});
console.log(hits)
for(const [name,gap] of Object.entries(hits)){
 if(name.startsWith('tube '))assert.ok(gap>-(shell-bore),name+' enters bore');
 else assert.ok(gap<=0,name+' above chute');
}
