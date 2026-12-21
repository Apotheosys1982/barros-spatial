import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {createPlayer} from '../../MotionForge/player.js';
import {catProfile,createCatTraversal} from '../../MotionForge/cat-traversal.js';
import {resolveMotionSettings} from '../../MotionForge/settings.js';
import {createCatPark} from '../src/cat-park.js';
import {createTerrain} from '../src/terrain.js';

const scene=JSON.parse(readFileSync(new URL('../scenes/frontier-ground.json',import.meta.url)));
const defaults=JSON.parse(readFileSync(new URL('../../MotionForge/controller.json',import.meta.url)));
const terrain=createTerrain(scene);
const flat=createCollisionWorld({heightAt:()=>0,size:[40,40]});
flat.register({id:'test',type:'ramp',start:[0,1,0],end:[4,3,0],half:.6,thickness:.15});
assert.ok(flat.contacts(2,1.65,0,.59,.145).length,'Capsule must hit a ramp side at slope height');
assert.equal(flat.contacts(2,0,0,.59,.145).length,0,'Clear space must remain below the ramp');
assert.equal(flat.floor(2,0,2,.145),2);
assert.equal(flat.ceiling(2,0,1.6,2.1,.145),1.85);
assert.ok(flat.obstruct([2,3,0],[2,0,0],.05)<.45,'Ramp must obstruct the camera sweep');
const collision=createCollisionWorld({heightAt:terrain.heightAt,size:scene.size});
const park=createCatPark(collision);
const settings=resolveMotionSettings(defaults,scene.motion);
for(const [name,values] of Object.entries(catProfile))Object.assign(settings[name],values);

function player(){
  const actor=createPlayer(settings,collision);
  const traversal=createCatTraversal(collision,settings.body);
  actor.setTraversal(traversal);
  return {actor,traversal};
}

for(const fps of [30,60,144]){
  const {actor,traversal}=player();
  actor.recover([-15.34,0,1.71]);
  const start=actor.state;
  const grip=collision.climbNearby(...start.position,start.height,settings.body.radius,0);
  assert.ok(grip);
  assert.equal(traversal.begin(grip),true);
  let reached,previous=0;
  for(let i=0;i<5*fps;i++){
    actor.advance(1/fps,{yaw:0});
    if(actor.state.gait==='climb'){
      assert.ok(actor.state.climbDistance>=previous);
      previous=actor.state.climbDistance;
    }
    if(actor.state.grounded&&actor.state.position[1]>3.8){reached=actor.state.position;break;}
  }
  assert.ok(reached,JSON.stringify(actor.snapshot()));
  assert.equal(actor.state.jumps,0);
}

// Reproduce the house's projecting balcony with known dimensions.
const balcony=createCollisionWorld({heightAt:()=>0,size:[20,20]});
balcony.register({id:'wall',type:'box',min:[-1,0,-2],max:[0,4,2],climbable:true});
balcony.register({id:'overhang',type:'box',min:[-1,1.7,-2],max:[.70,1.95,2]});
const climber=createPlayer(settings,balcony);
climber.setTraversal(createCatTraversal(balcony,settings.body));
climber.recover([.56,0,0]);
let backedAround=false;
for(let i=0;i<540;i++){
  const [x]=climber.state.position;
  climber.advance(1/120,{yaw:Math.PI/2,forward:1,ascend:true});
  const [nx,y]=climber.state.position;
  if(climber.state.gait==='climb'){
    assert.ok(Math.abs(nx-x)<.045,'Climbing must not teleport through the wall or overhang');
    backedAround ||= nx>.84&&y>1.10&&y<1.70;
  }
  if(climber.state.grounded&&y>=4)break;
}
assert.ok(backedAround&&climber.state.grounded&&climber.state.position[1]>=4,JSON.stringify(climber.snapshot()));

const {actor}=player();
actor.recover([-22.73,0,3.1]);
const route=[[-22.34,3.04],[-21.37,2.61],[-20.29,1.94],[-19.38,1.09],[-18.34,.54],[-17.21,.38]];
for(const [x,z] of route){
  let arrived=false;
  for(let i=0;i<300;i++){
    const b=actor.state,dx=x-b.position[0],dz=z-b.position[2],d=Math.hypot(dx,dz);
    if(d<.14&&b.grounded){arrived=true;break;}
    actor.advance(1/120,{yaw:Math.atan2(-dx,-dz),forward:Math.min(.57,d*2)});
  }
  assert.ok(arrived,JSON.stringify({target:[x,z],actual:actor.state.position,yaw:actor.state.yaw,hit:actor.bodyContacts(...actor.state.position),ramp:collision.rampSupport(actor.state.position[0]+.013,actor.state.position[2]-.013,.145),probe:actor.bodyContacts(actor.state.position[0]+.013,collision.rampSupport(actor.state.position[0]+.013,actor.state.position[2]-.013,.145),actor.state.position[2]-.013)}));
}
assert.ok(actor.state.position[1]>3.3);
assert.equal(park.snapshot().marks.length,0);
console.log('PASS inclined support, underpass, ceiling, camera sweep, assisted climb at three frame rates and uphill slide traversal');
