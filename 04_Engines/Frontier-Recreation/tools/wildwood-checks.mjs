import assert from 'node:assert/strict';
import {Scene} from 'three';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {resolveMotionSettings} from '../../MotionForge/settings.js';
import {createWildlife} from '../src/wildlife.js';
import {createCritterEscape} from '../src/critter-escape.js';
import {createHabitats} from '../src/critters-habitat.js';
import {createGroundCritter} from '../src/ground-critter.js';
import defaults from '../../MotionForge/controller.json' with {type:'json'};

const scene=new Scene(),heightAt=()=>0,size=[100,100];
const solids=createCollisionWorld({heightAt,size});
const habitat=createHabitats({heightAt},solids,size,401);
const tags=[];
const wildlife=createWildlife({heightAt},tag=>tags.push(tag),habitat);
let position=[0,0,7.4],hidden=false;
const navigation={solids,isPaused:false,critterPosition:()=>position.slice(),hideCritter:value=>hidden=value,
  placeCritter:at=>{position=at.slice();}};
const mode=createCritterEscape(scene,navigation,habitat,wildlife,resolveMotionSettings(defaults));
const before=wildlife.stats().total;
mode.start('rabbit');
assert.equal(mode.hunters.length,2);
const quiet=[...wildlife.stats().animals];
for(let i=0;i<900;i++){
  mode.advance(1/60,wildlife.stats().animals);
  wildlife.update(1/60,position,false,false,[],null,false,mode.hunters);
}
assert.ok(tags.length>=2,'Hunters should catch wild animals');
assert.deepEqual([...new Set(tags.map(tag=>tag.hunter))].sort(),['ash','rusty']);
assert.equal(wildlife.stats().total,before);

mode.start('rabbit');
for(let i=0;i<160;i++)mode.advance(1/60,[]);
const at=mode.hunters[0].position;
position=[at[0]+1.25,at[1]+.05,at[2]];
mode.advance(.016,[]);
assert.equal(mode.snapshot().caught,0,'Windup must not award a tag');
for(let i=0;i<26&&mode.snapshot().caught===0;i++)mode.advance(.016,[]);
assert.ok(mode.snapshot().hunters.some(cat=>cat.striking),'Catch must occur during the animated strike');
wildlife.update(.016,position,false,false,[],null,false,[]);
assert.equal(mode.snapshot().caught,1);
assert.equal(mode.snapshot().transit,'tag');
assert.ok(hidden);
assert.ok(wildlife.stats().confetti>=112);
const hit=position.slice();
for(let i=0;i<120;i++)mode.advance(1/60,quiet);
assert.equal(hidden,false);
assert.notDeepEqual(position,hit);
assert.equal(mode.snapshot().caught,1);

const first=habitat.sites.find(site=>site.kind==='burrow');
position=first.position.slice();
assert.ok(mode.use());
assert.equal(mode.snapshot().transit,'burrow');
for(let i=0;i<54;i++)mode.advance(1/60,quiet);
assert.deepEqual(position,habitat.exit(first).position);
assert.notEqual(first.id,habitat.exit(first).id);
assert.equal(hidden,false);
assert.equal(wildlife.stats().total,before);

const tree=habitat.sites.find(site=>site.kind==='tree');
const [x,,z]=tree.position;
const squirrel=createGroundCritter(solids,[x,0,z+.51],'squirrel');
for(let i=0;i<88;i++)squirrel.step(1/60,{forward:1,strafe:0,ascend:true},0);
assert.ok(squirrel.position.y>3.45,'Squirrel climbed to '+squirrel.position.y);
const climber=createGroundCritter(solids,[x,0,z+.85],'squirrel');
const way=habitat.approach('squirrel',climber.position.toArray());
assert.equal(way.label,'Climb to the nest');
assert.ok(climber.startRoute(way.path));
for(let i=0;i<240;i++)climber.step(1/60,{forward:0,strafe:0},0);
const nest=habitat.near('squirrel',climber.position.toArray());
assert.equal(nest.kind,'nest');
const down=habitat.approach('squirrel',climber.position.toArray());
assert.equal(down.label,'Climb down');
assert.ok(climber.startRoute(down.path));
for(let i=0;i<160;i++)climber.step(1/60,{forward:0,strafe:0},0);
assert.ok(climber.position.y<.20);
assert.ok(habitat.sites.some(site=>site.kind==='cave'));
assert.ok(habitat.sites.some(site=>site.kind==='nest'));
mode.stop();
assert.equal(scene.children.length,0);
console.log('PASS shared population, independent hunters, real contact confetti, respawn, linked tunnels and squirrel climbing');

// Put pressure behind each wildlife actor so it approaches a real refuge.
for(const [id,kind] of [['rabbit-0','burrow'],['squirrel-6','tree']]){
  const sample=createWildlife({heightAt},()=>{},habitat);
  const critter=()=>sample.stats().animals.find(a=>a.id===id);
  const [x,,z]=critter().position;
  const distance=site=>Math.hypot(site.position[0]-x,site.position[2]-z);
  const goal=habitat.sites.filter(site=>site.kind===kind)
    .reduce((near,site)=>distance(site)<distance(near)?site:near);
  for(let i=0;i<1000&&critter().state!=='sheltered';i++){
    const [x,y,z]=critter().position;
    const dx=goal.position[0]-x,dz=goal.position[2]-z,len=Math.hypot(dx,dz)||1;
    sample.update(1/60,[-49,0,-49],false,false,[],null,false,[{id:'ash',position:[x-1.75*dx/len,y,z-1.75*dz/len]}]);
  }
  assert.equal(critter().state,'sheltered');
}
console.log('PASS wild rabbits and squirrels use physical refuges when pressured');
