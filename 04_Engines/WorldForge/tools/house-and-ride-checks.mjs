import {makeTube} from '../src/tube.js';
import {flumeRide} from '../src/flume.js';
import {Scene} from 'three';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PerspectiveCamera,Vector3} from 'three';
import {createCabin} from '../src/cabin.js';
import {createTerrain} from '../src/terrain.js';
import {createCatStunt,createPoolStunts} from '../src/pool-stunts.js';
import {spiral} from '../src/spiral-stair.js';
import {upperFloor,slideEntrance} from '../src/house-layout.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {createPlayer} from '../../MotionForge/player.js';
import {catProfile,createCatTraversal} from '../../MotionForge/cat-traversal.js';
import {resolveMotionSettings} from '../../MotionForge/settings.js';

const [scene,defaults]=await Promise.all([
  new URL('../scenes/frontier-ground.json',import.meta.url),
  new URL('../../MotionForge/controller.json',import.meta.url),
].map(async path=>JSON.parse(await readFile(path,'utf8'))));
const terrain=createTerrain(scene);
const site=terrain.pool;
assert.equal(scene.integration.modern,true);
assert.equal(scene.backyardPool.stunts,true);

// The splash texture only needs a 2D canvas. The physics, geometry and trajectory use the real modules.
globalThis.document={createElement:()=>({getContext:()=>({
  createRadialGradient:()=>({addColorStop(){}}),fillRect(){},
})})};
const stunts=createPoolStunts(site,{terrace:true});
const tube=makeTube(new Scene(),terrain);
const camera=new PerspectiveCamera(65,1.6,.1,200);
const tick=1/120;
camera.position.set(4,6,1);
camera.lookAt(new Vector3(...slideEntrance));

function scenario(avatar){
  const solids=createCollisionWorld({heightAt:terrain.heightAt,size:scene.size,liquid:site});
  const {model,behavior}=createCabin({backDoor:true,modern:true});
  const settings=resolveMotionSettings(defaults,scene.motion);
  if(avatar==='cat') for(const [section,values] of Object.entries(catProfile)) Object.assign(settings[section],values);
  const actor=createPlayer(settings,solids);
  if(avatar==='cat') actor.setTraversal(createCatTraversal(solids,settings.body));
  model.updateMatrixWorld(true);
  behavior.attach({solids,player:actor,radius:settings.body.radius},'house');
  for(const collider of [...stunts.solids,...tube.solids]) solids.register(collider);
  function open(name){
    const part=model.getObjectByName(name);
    assert.ok(part,name);
    assert.equal(behavior.toggle(part,actor.state.position),true);
    for(let i=0;i<90;i++) behavior.update(tick);
    assert.equal(behavior.describe(part).phase,'open');
  }
  function go(x,z,{expectRide=false}={}){
    for(let step=0;step<1000;step++){
      const before=actor.state.position.slice();
      const dx=x-before[0],dz=z-before[2],d=Math.hypot(dx,dz);
      if(d<.034&&!expectRide) return;
      actor.advance(tick,{
        yaw:Math.atan2(-dx,-dz),forward:Math.min(1,d*2.0/settings.body.walkSpeed),
      });
      if(recording&&avatar==='human'){
        const [x,y,z]=actor.state.position;
        const previous=recording.at(-1);
        if(!previous||Math.hypot(x-previous[0],y-previous[1],z-previous[2])>.095)
          recording.push([x,y,z,actor.state.yaw]);
      }
      if(avatar==='cat'){
        const ride=stunts.automatic(before,actor.state.position);
        if(ride){
          assert.ok(expectRide,'A ride triggered outside the expected approach');
          return ride;
        }
      }
    }
    assert.fail(JSON.stringify({avatar,target:[x,z],position:actor.state.position,vy:actor.state.velocity,expectRide}));
  }
  function use(id){
    let node;
    model.traverse(part=>{if(part.userData.cabinControl===id)node??=part;});
    assert.ok(node,id);
    assert.equal(behavior.toggle(node,actor.state.position),true,id);
    assert.equal(behavior.describe(node).phase,'active',id);
    if(!['powder-toilet','upstairs-toilet','house-toy','scratch'].includes(id))
      assert.equal(behavior.toggle(node,actor.state.position),true,id);
  }
  return {avatar,actor,solids,model,behavior,open,go,use};
}

const spiralRoute=Array.from({length:36},(_,i)=>{
  const angle=spiral.start-.22+(spiral.end-spiral.start+.22)*i/35;
  return [spiral.x+.84*Math.cos(angle),spiral.z+.84*Math.sin(angle)];
});
function climbStair(test){
  test.go(.35,1.76);
  test.go(2.59,1.57);
  test.go(2.48,.56);
  for(const point of spiralRoute)test.go(...point);
  test.go(2.51,1.83);
  assert.ok(Math.abs(test.actor.state.position[1]-upperFloor)<.024,'Spiral reaches the upper hall');
}
function goTerraceDoor(test){
  test.go(.77,1.83);
  test.go(-.07,1.83);
  const hallwayZ=test.avatar==='cat'?-1.59:-1.78;
  test.go(-.07,hallwayZ);
  test.go(2.04,hallwayZ);
}
function complete(ride,actor,solids,axis){
  const stunt=createCatStunt(ride,actor.state.position,camera,false);
  let frame,ticks=0,rotation=0;
  const seen=new Set();
  do {
    frame=stunt.advance(1/60);
    seen.add(frame.gait);
    rotation=Math.max(rotation,Math.abs(frame[axis]));
    ticks++;
  } while(!frame.done&&ticks<360);
  assert.ok(frame.done&&frame.splash&&seen.has('airborne')&&seen.has('swim'));
  assert.ok(rotation>6,'The aerial maneuver makes a full rotation');
  assert.ok(solids.waterAt(frame.p.x,frame.p.z)!==null);
  assert.ok(actor.landInWater(frame.p.x,frame.p.z,frame.yaw));
  assert.equal(actor.state.gait,'swim');
  const before=actor.state.position.slice();
  for(let i=0;i<70;i++) actor.advance(tick,{forward:1,yaw:actor.state.yaw});
  assert.ok(Math.hypot(actor.state.position[0]-before[0],actor.state.position[2]-before[2])>.14);
  return {ticks,splash:before};
}

const routes={};
let recording=null;
for(const avatar of ['human','cat']){
  const test=scenario(avatar);
  test.go(0,5.92);
  test.open('Front door');
  test.go(0,2.12);
  climbStair(test);
  for(const point of spiralRoute.slice().reverse())test.go(...point);
  test.go(2.48,.56);
  assert.ok(test.actor.state.position[1]<.32,'Walk downstairs to the living room');
  for(const point of spiralRoute)test.go(...point);
  test.go(2.51,1.83);
  goTerraceDoor(test);
  test.open('Terrace door');
  test.go(2.04,-3.03);
  assert.ok(test.actor.state.position[1]>=upperFloor-.024&&
    test.actor.state.position[1]<=stunts.rides[0].start.y+.012,'Terrace and raised slide threshold remain walkable');
  routes[avatar]={terrace:test.actor.state.position.slice()};
  if(avatar==='cat'){
    test.go(slideEntrance[0],-3.28);
    assert.equal(stunts.nearby(test.actor.state.position)?.ride.id,'slide');
    const ride=test.go(slideEntrance[0],-3.92,{expectRide:true});
    assert.equal(ride.id,'slide');
    routes.slide=complete(ride,test.actor,test.solids,'flip');
  }else{
    test.go(2.04,-1.78);
    test.go(-.07,-1.78);
    test.go(-.07,1.83);
    test.go(2.51,1.83);
    for(const point of spiralRoute.slice().reverse())test.go(...point);
    assert.ok(test.actor.state.position[1]<.62,'Human can walk downstairs again');
  }
}

for(const avatar of ['human','cat']){
  const test=scenario(avatar);
  test.go(0,5.92);
  test.open('Front door');
  test.go(0,1.95);
  if(avatar==='human')recording=[];
  test.go(0,3.25);
  test.go(.95,3.25);
  test.go(0,3.25);
  test.go(0,2.06);
  test.go(-4.75,2.04);
  test.open('Powder room door');
  test.go(-4.75,3.25);
  if(avatar==='human'){
    test.go(-4.94,3.73);
    test.use('powder-tap');
    test.go(-5.48,3.36);
    test.use('powder-toilet');
  }
  test.go(-4.75,3.25);
  test.go(-4.75,2.04);
  test.go(-1.24,2.04);
  test.go(-1.24,-1.32);
  test.go(-5.34,-1.38);
  if(avatar==='human'){
    test.use('hob');
    test.use('oven');
    test.go(-5.38,-1.94);
    test.use('kitchen-tap');
    test.go(-5.37,-.53);
    test.use('fridge');
  }
  test.go(-5.34,-1.38);
  test.go(-3.46,-1.4);
  test.go(-1.24,-1.4);
  test.go(-1.24,2.04);
  test.go(0,2.04);
  climbStair(test);
  test.go(2.51,2.92);
  test.go(-1.54,2.92);
  test.go(-1.54,2.08);
  test.open('Bedroom door');
  test.go(-3.33,2.08);
  test.go(-3.05,3.27);
  test.go(-3.33,2.08);
  test.go(-1.54,2.08);
  test.go(-1.54,-.385);
  test.open('Full bathroom door');
  test.go(-3.32,-.385);
  test.go(-4.29,-.80);
  if(avatar==='human'){
    test.go(-4.03,-1.10);
    test.use('bath-tap');
    test.go(-4.80,-.51);
    test.use('upstairs-toilet');
  }
  test.go(-5.29,-.83);
  test.go(-5.29,-1.24);
  const shower=test.model.getObjectByName('Shower mixer');
  const spray=test.model.getObjectByName('Shower spray');
  assert.equal(test.behavior.toggle(shower,test.actor.state.position),true);
  assert.equal(spray.visible,true);
  assert.equal(test.behavior.toggle(shower,test.actor.state.position),true);
  assert.equal(spray.visible,false);
  test.go(-5.29,-.83);
  test.go(-4.29,-.80);
  test.go(-3.32,-.385);
  test.go(-1.54,-.385);
  test.go(-.55,-.92);
  const hallwayZ=test.avatar==='cat'?-1.59:-1.78;
  test.go(-.07,hallwayZ);
  test.go(2.04,hallwayZ);
  test.open('Terrace door');
  test.go(2.04,-3.14);
  test.go(-7.76,-3.18);
  test.go(-7.76,.98);
  test.go(-7.76,1.27);
  test.go(-6.78,1.27);
  test.go(-3.60,1.27);
  test.go(-3.60,-1.07);
  assert.ok(flumeRide(tube.curve,site.water,()=>{}).nearby(test.actor.state.position));
  routes[avatar].boarding=test.actor.state.position.slice();
  test.go(-3.60,1.27);
  test.go(-2.73,1.27);
  assert.ok(test.actor.state.position[1]>=5.98,'Terrace staircase reaches the rooftop garden');
  routes[avatar].roofGarden=test.actor.state.position.slice();
  test.go(-.62,.67);
  test.go(.91,-.60);
  if(recording&&avatar==='human'){routes.walkthrough=recording;recording=null;}
  const valve=test.model.getObjectByName('Garden irrigation valve');
  assert.equal(test.behavior.toggle(valve,test.actor.state.position),true);
  assert.equal(test.model.getObjectByName('Rooftop sprinkler').visible,true);
  const feeder=test.behavior.nearby([2.39,6.15,-1.55],'bird');
  assert.equal(feeder.node.name,'Bird feeder');
  assert.equal(test.behavior.toggle(feeder.node,[2.39,6.15,-1.55]),true);
}

const board=scenario('cat');
const boardZ=site.opening.far+.89;
board.actor.recover([site.opening.left-1.1,site.deck,boardZ]);
const sequence=board.go(site.opening.left+.85,boardZ,{expectRide:true});
assert.equal(sequence.id,'springboard');
assert.equal(stunts.nearby(board.actor.state.position)?.ride.id,'springboard');
routes.board=complete(sequence,board.actor,board.solids,'roll');

const [x,y,z]=slideEntrance;
assert.equal(stunts.automatic([x,0,z+.5],[x,0,z-.7]),null);
assert.equal(stunts.automatic([x+1.4,y,z+.5],[x+1.4,y,z-.7]),null);
assert.equal(stunts.automatic([x,y,z-.14],[x,y,z+.4]),null,'Walking backwards out of the chute does not start it');
assert.equal(stunts.automatic([x,y,z+.53],[x,y,z-.63])?.id,'slide','A fast step cannot tunnel through the inlet');
assert.equal(stunts.automatic([x,y,z+.45],[x,y,z+.45]),null);
stunts.slide.visible=false;
assert.equal(stunts.automatic([x,y,z+.23],[x,y,z-.28]),null);
assert.equal(stunts.nearby([x,y,z+.10]),null);
console.log(JSON.stringify({status:'passed',routes},null,2));

