import {createWeather,daylightAt} from '../src/weather.js';
import {createBirdPlayer} from '../src/bird-player.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import * as T from 'three';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const config=JSON.parse(readFileSync('scenes/frontier-ground.json'));
const sky=createWeather(new T.Scene(),config.weather,1),camera=new T.PerspectiveCamera();
for(let t=0;t<=1560;t++){
 if(t)sky.update(1,camera,true);
 const snapshot=sky.snapshot();
 const light=daylightAt(config.lighting.presets,config.atmosphere,snapshot);
 if(t%780<=600)assert.equal(light.atmosphere.night,0);
 else assert.ok(light.atmosphere.night>0);
 if(t%780===0||t%780===600||t%780===690)console.log(t,snapshot.hour,light.atmosphere.night);
}
for(const hz of [30,60,144]){
 const solids=createCollisionWorld({size:[100,100],heightAt:()=>0});
 solids.register({id:'perch',type:'box',min:[-1,0,-1],max:[1,2,1]});
 for(const crouch of [false,true]){
   const bird=createBirdPlayer(solids,[0,4,0]);
   for(let i=0;i<hz*3;i++)bird.step(1/hz,{forward:0,strafe:0,crouch},0,0);
   assert.equal(bird.snapshot().state,'perched');
   assert.deepEqual(bird.position.toArray(),[0,2.016,0]);
   assert.deepEqual(bird.snapshot().velocity,[0,0,0]);
   for(let i=0;i<hz;i++)bird.step(1/hz,{forward:0,strafe:0,ascend:true},0,0);
   assert.ok(bird.position.y>4);
 }
}
console.log('PASS two simulated cycles and six landings with takeoff');
import {createTerrain} from '../src/terrain.js';
import {createHabitats} from '../src/critters-habitat.js';
import {createGroundCritter} from '../src/ground-critter.js';
const terrain=createTerrain(config),solids=createCollisionWorld({size:config.size,heightAt:terrain.heightAt});
const h=createHabitats(terrain,solids,config.size,config.seed);
let count=0;
for(const tree of h.sites.filter(t=>t.kind==='tree')){
 for(const species of ['bird','squirrel'])for(const [dx,dz] of [[0,4],[0,-4],[4,0],[-4,0]]){
   const x=tree.position[0]+dx,z=tree.position[2]+dz;
   const pos=[x,terrain.heightAt(x,z),z];
   const actor=species==='bird'?createBirdPlayer(solids,pos):createGroundCritter(solids,pos,species);
   const step=()=>actor.step(1/60,{forward:0,strafe:0},0,0);
   const trip=h.approach(species,pos);
   assert.ok(actor.startRoute(trip.path));assert.ok(!actor.startRoute(trip.path));
   for(let j=0;j<480;j++)step();
   assert.equal(h.near(species,actor.position.toArray())?.id,tree.id.replace('crown','nest'),tree.id+' '+species);
   assert.ok(actor.startRoute(h.approach(species,actor.position.toArray()).path));
   for(let j=0;j<180;j++)step();
   assert.ok(actor.position.y<terrain.heightAt(actor.position.x,actor.position.z)+.1);
   count++;
 }
}
console.log('Return trips',count);
