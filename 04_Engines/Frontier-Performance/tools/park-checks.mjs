import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createCatPark,parkSpawn} from '../src/cat-park.js';
import {createTerrain} from '../src/terrain.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {createPlayer} from '../../MotionForge/player.js';
import {catProfile,createCatTraversal} from '../../MotionForge/cat-traversal.js';
import {resolveMotionSettings} from '../../MotionForge/settings.js';
const [scene,defaults]=await Promise.all([
  new URL('../scenes/frontier-ground.json',import.meta.url),
  new URL('../../MotionForge/controller.json',import.meta.url),
].map(async path=>JSON.parse(await readFile(path,'utf8'))));
const terrain=createTerrain(scene);
const solids=createCollisionWorld({heightAt:terrain.heightAt,size:scene.size});
const park=createCatPark(solids);
const settings=resolveMotionSettings(defaults,scene.motion);
for(const [section,values] of Object.entries(catProfile)) Object.assign(settings[section],values);
const actor=createPlayer(settings,solids);
actor.setTraversal(createCatTraversal(solids,settings.body));
const go=(x,z)=>{
  for(let i=0;i<420;i++){
    const [a,,b]=actor.state.position,d=Math.hypot(x-a,z-b);
    if(d<.03)return;
    actor.advance(1/120,{forward:Math.min(1,3*d/settings.body.walkSpeed),yaw:Math.atan2(a-x,b-z)});
    park.update(1/120,actor.state,true);
  }
  assert.fail(JSON.stringify({x,z,p:actor.state.position}));
};
actor.recover(parkSpawn);
go(-6.2,.3);
assert.equal(actor.state.position[1],1.68);
go(-7.9,.3);
assert.ok(actor.state.position[1]>1.4);
go(-9.47,.3);
assert.equal(actor.state.position[1],1.68);
assert.equal(park.bats,0);
actor.recover([-7.9,0,3]);
go(-7.9,.3);
assert.ok(park.bats>0);
console.log('PASS steps, rope bridge, lookout and swatting the ball from below');

// The optional jumping route must support every landing at real capsule size.
actor.recover([-12.25,0,4.36]);
for(const [x,z,h] of [[-12.25,3.2,.52],[-11.65,1.43,1.08],[-12.68,.10,1.64],[-11.86,-1.70,2.22],
  [-13.02,-2.74,2.77],[-14.61,-2.77,3.32],[-14.61,-.74,3.85]]){
  let landed=false;
  for(let i=0;i<220;i++){
    const b=actor.state,dx=x-b.position[0],dz=z-b.position[2],d=Math.hypot(dx,dz);
    if(i&&b.grounded&&Math.abs(b.position[1]-h)<.035&&d<.19){landed=true;break;}
    actor.advance(1/120,{forward:Math.min(1,d/.6),yaw:Math.atan2(-dx,-dz),jump:i===0});
  }
  assert.ok(landed,'Jumping route missed '+[x,z,h].join(', '));
}
console.log('PASS seven jumps to the summit');

// Simulate a full minute of autonomous activity before presenting a moving cat.
const {createWildlife}=await import('../src/wildlife.js');
const {populateEnvironment}=await import('../src/vegetation.js');
const events=[];
const wildlife=createWildlife(terrain,event=>events.push(event));
const population=populateEnvironment(scene,terrain,scene.quality.profiles.balanced);
wildlife.setObstacles(population.transforms);
const seen=new Set(),species=new Set();
for(let i=0;i<3600;i++){
  wildlife.update(1/60,null);
  if(i%12!==0)continue;
  for(const a of wildlife.stats().animals){
    assert.ok(a.position.every(Number.isFinite));
    seen.add(a.state);
    species.add(a.species);
  }
}
assert.equal(wildlife.stats().tags,0);
assert.ok(['foraging','roaming','flying'].every(mode=>seen.has(mode)));
assert.deepEqual(species,new Set(['bird','rabbit','squirrel']));
const subjects=wildlife.stats().animals;
const [x,y,z]=subjects[0].position;
// Population changes can place a second animal on the old approach point.
const approach=[1,-1].map(sign=>[x+sign*1.6,y,z]).find(([px])=>subjects.every(a=>Math.hypot(a.position[0]-px,a.position[2]-z)>.76));
assert.ok(approach);
wildlife.update(0,approach,true,false);
assert.ok(wildlife.stats().fleeing>0,'A nearby cat should provoke escape before contact');
assert.equal(events.length,0);

// Exercise every identity with no simulation time between catches, including
// a pounce at the upper vertical limit. No tagged NPC may leave a body or shadow.
const shadows=wildlife.group.getObjectByName('Wildlife · contact shadows');
const bodies=wildlife.group.getObjectByName('Wildlife · rabbits, squirrels and songbirds');
const paper=wildlife.group.getObjectByName('Wildlife · confetti');
const fullCount=bodies.count;
for(const target of subjects){
  const [x,y,z]=target.position;
  wildlife.update(0,[x,y+1.4,z],true,true);
  assert.equal(wildlife.stats().animals.find(a=>a.id===target.id).state,'respawning');
}
assert.equal(events.length,subjects.length);
assert.deepEqual(new Set(events.map(e=>e.id)),new Set(subjects.map(a=>a.id)));
assert.deepEqual(new Set(events.map(e=>e.species)),species);
assert.ok(events.every(e=>e.pounce));
assert.equal(shadows.count,0);
assert.equal(bodies.count,0);
assert.equal(wildlife.stats().confetti,112*subjects.length);
assert.equal(paper.count,wildlife.stats().confetti);
assert.ok(paper.visible);
const launch=paper.instanceMatrix.array.slice(0,16);
for(let i=0;i<2;i++) wildlife.update(1/60,subjects[0].position,true,true);
assert.notDeepEqual(paper.instanceMatrix.array.slice(0,16),launch,'Confetti must move');
assert.ok(paper.instanceMatrix.array.every(Number.isFinite));
assert.equal(events.length,subjects.length,'Hidden wildlife cannot be tagged twice');

const player=[0,0,7.4];
for(let i=2;i<143;i++) wildlife.update(1/60,player,true,false);
assert.equal(wildlife.stats().confetti,0);
assert.equal(paper.visible,false);
assert.equal(wildlife.stats().respawns,0);
wildlife.update(1/60,player,true,false);
const after=wildlife.stats();
assert.equal(after.respawns,subjects.length);
assert.equal(shadows.count,subjects.length);
assert.equal(bodies.count,fullCount);
for(const a of after.animals){
  const [ox,,oz]=subjects.find(b=>b.id===a.id).position;
  const [x,y,z]=a.position;
  assert.equal(a.state,'foraging');
  assert.ok(Math.hypot(x-ox,z-oz)>=10,'Respawn stays clear of the catch');
  assert.ok(Math.hypot(x-player[0],z-player[2])>=8,'Respawn stays clear of the cat');
  assert.equal(y,terrain.heightAt(x,z));
}
wildlife.update(0,after.animals[0].position,true,false);
assert.equal(wildlife.stats().tags,subjects.length+1,'Respawned wildlife can be caught again');
assert.equal(events.at(-1).pounce,false);

// The opening songbird and squirrel are close enough for one shared pounce.
const pair=[];
const yard=createWildlife(terrain,e=>pair.push(e));
yard.setObstacles(population.transforms);
yard.update(1/60,[1.55,0,5.425],true,true);
assert.deepEqual(new Set(pair.map(e=>e.species)),new Set(['bird','squirrel']));
assert.equal(yard.stats().tags,2);
assert.equal(yard.stats().confetti,224);
assert.equal(yard.stats().lastTag,pair.at(-1).species);
population.dispose();
console.log('PASS 3600 autonomous frames, three species, escape, simultaneous pounce, confetti, hidden bodies and shadows, safe respawn and repeat catch');
