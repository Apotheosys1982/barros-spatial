import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createCollisionWorld} from './collision.js';
import {createPlayer} from './player.js';
import {createCameraEffects} from './effects.js';

const config=JSON.parse(await readFile(new URL('./controller.json',import.meta.url)));
Object.assign(config.spawn,{position:[0,0,0],yawDegrees:0,pitchDegrees:0});
const supported=()=>createCollisionWorld({heightAt:()=>0,size:[40,40]});
const playerFor=world=>createPlayer(config,world);
const step=1/config.simulation.hz;
const check=(value,expected,epsilon=1e-6)=>assert.ok(Math.abs(value-expected)<epsilon,`${value} != ${expected}`);
function drive(player,seconds,input={},cadence=[step],sample=()=>{}){
  for(let i=0,time=0;time<seconds-1e-10;i++){
    const dt=Math.min(cadence[i%cadence.length],seconds-time);
    player.advance(dt,input);
    time+=dt;
    sample(player.state);
  }
}
const sequence=[[1,{forward:1}],[.7,{forward:1,sprint:true}],[.55,{strafe:1}],[.5,{crouch:true}],[.5,{}]];
function trajectory(cadence){
  const player=playerFor(supported());
  for(const [time,input] of sequence) drive(player,time,input,cadence);
  return player.snapshot();
}
const invariant=trajectory([1/60]);
for(const cadence of [[1/30],[1/144],[.006,.028,.014,.018,.043]]){
  const other=trajectory(cadence);
  assert.equal(other.ticks,invariant.ticks);
  invariant.position.forEach((n,i)=>check(n,other.position[i]));
  assert.equal(other.steps,invariant.steps);
}

const walk=playerFor(supported());
drive(walk,.1,{forward:1});
check(Math.hypot(...walk.state.velocity),1.4);
drive(walk,.8,{forward:1});
check(walk.state.velocity[2],-4.5);
drive(walk,.5,{forward:1,sprint:true});
check(walk.state.velocity[2],-7.2);
drive(walk,.6);
check(walk.state.velocity[2],0);

const jumper=playerFor(supported());
const airborne=[],landings=[];
jumper.events.addEventListener('grounded',e=>airborne.push(e.detail.grounded));
jumper.events.addEventListener('land',e=>landings.push(e.detail.speed));
jumper.advance(step,{jump:true});
let apex=0;
drive(jumper,1,{},[step],body=>{apex=Math.max(apex,body.position[1]);});
assert.ok(apex>.83&&apex<.93);
assert.deepEqual(airborne,[false,true]);
assert.ok(landings[0]>5&&landings[0]<6.2);
check(jumper.state.position[1],0);

const wall=supported();
wall.register({id:'wall',type:'box',min:[-4,0,-3.0],max:[4,2,-2.7]});
const walker=playerFor(wall);
drive(walker,2,{forward:1,sprint:true});
check(walker.state.position[2],-2.7+config.body.radius,1e-5);
assert.ok(walker.state.impacts);
assert.equal(wall.contacts(...walker.state.position,walker.state.height,config.body.radius).length,0);
const fraction=wall.obstruct([0,1,0],[0,1,-6],.2);
assert.ok(fraction>.39&&fraction<.46);
wall.remove('wall');
drive(walker,.45,{forward:1});
assert.ok(walker.state.position[2]<-3);

const deck=supported();
deck.register({id:'riser',type:'cylinder',x:0,z:-4,radius:2,bottom:0,top:.27});
const riser=playerFor(deck);
drive(riser,.96,{forward:1});
check(riser.state.position[1],.27);
assert.ok(riser.state.grounded);
drive(riser,1,{forward:1});
check(riser.state.position[1],0);

const under=supported();
under.register({id:'ceiling',type:'box',min:[-4,1.25,-4],max:[4,2.1,-1.5]});
const crawling=playerFor(under);
drive(crawling,1,{forward:1,crouch:true});
assert.ok(crawling.state.position[2]<-1.6);
drive(crawling,.6);
assert.ok(crawling.state.crouched);
assert.ok(crawling.state.height<=1.25,JSON.stringify(crawling.state));
drive(crawling,2,{forward:1,crouch:true});
drive(crawling,1);
check(crawling.state.height,config.body.height);

const sloped=createCollisionWorld({heightAt:(x,z)=>-.27*z,size:[40,40]});
const sloper=playerFor(sloped);
drive(sloper,1,{forward:1});
check(sloper.state.position[1],sloped.heightAt(sloper.state.position[0],sloper.state.position[2]));
assert.ok(sloper.state.position[1]>.7);
const steep=playerFor(createCollisionWorld({heightAt:(x,z)=>-1.7*z,size:[40,40]}));
drive(steep,1,{forward:1});
check(steep.state.position[2],0);
steep.state.position=[NaN,Infinity,0];
steep.advance(step);
assert.ok(steep.state.position.every(Number.isFinite));
const edge=playerFor(supported());
drive(edge,7,{forward:1,sprint:true});
check(edge.state.position[2],-19.5);

const p=playerFor(supported()), camera=createCameraEffects(config,p);
let maxBob=0;
drive(p,1,{forward:1},[step],()=>{maxBob=Math.max(maxBob,Math.abs(camera.update(step,{strafe:0}).bob));});
assert.ok(maxBob>.006);
const oldDistance=p.state.groundDistance;
camera.settings.enabled=false;
drive(p,.75,{forward:1},[step],()=>{
  const optics=camera.update(step,{strafe:0});
  assert.equal(optics.bob,0);
  assert.equal(optics.landing,0);
  assert.equal(optics.roll,0);
});
assert.ok(p.state.groundDistance-oldDistance>3);
assert.ok(p.state.steps>5);
console.log(JSON.stringify({status:'passed',timestamp:new Date().toISOString(),
  schedules:['30 Hz','60 Hz','144 Hz','mixed 6–43 ms'],
  fixedSchedules:invariant,apexMeters:apex,landingSpeed:landings[0],cameraObstructionFraction:fraction,
  unblockedCrouch:config.body.crouchHeight,maxWalkBob:maxBob,stepCount:p.state.steps,
  checks:['equal fixed-step replay across render schedules','acceleration walk sprint and braking','jump apex and landing event',
    'registered wall collision with capsule clearance and camera cast','cylinder step and terrain return',
    'crouch under low ceiling with blocked stance extension','slope grounding, steep-slope limit, bounds and invalid recovery',
    'distance-driven gait verified while cosmetic effects disabled']},null,2));
