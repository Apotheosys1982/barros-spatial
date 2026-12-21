import assert from 'node:assert/strict';
import * as T from 'three';
import {createBounce} from '../src/bounce.js';
import {createParty} from '../src/party.js';
import {seeded} from '../src/config.js';
import {createTerrain} from '../src/terrain.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {createHabitats} from '../src/critters-habitat.js';
import {populateEnvironment} from '../src/vegetation.js';
import cfg from '../scenes/frontier-ground.json' with {type:'json'};
const terrain=createTerrain(cfg),solids=createCollisionWorld({heightAt:terrain.heightAt,size:cfg.size});
const camera=new T.PerspectiveCamera(52,1.75,.15,650);
const sounds={},sound=(name,pos)=>{sounds[name]=(sounds[name]||0)+1;assert(pos.every(Number.isFinite));};
const random=seeded(817219);
const b=createBounce({terrain,solids,sound,random});
const pop=populateEnvironment(cfg,terrain,cfg.quality.profiles.fidelity);
for(const kind of ['fir','aspen','granite','slate']){
 for(const {position:[x,y,z],scale} of pop.transforms[kind]){
  assert(Math.hypot(x-b.center[0],z-b.center[2])>2.35+scale*({fir:.17,aspen:.145,granite:.63,slate:.61})[kind]);
 }
}
const riders=['cat','kitten','bird','squirrel','rabbit','cat'];
assert(!b.join('distant','cat',[10,0,30]));
assert(b.near(b.entry));
const maxima=riders.map(()=>0);
let compression=0,minClear=Infinity,worstCrowd=0;
for(let i=0;i<15000;i++){
 if(i%65===0&&i/65<6)assert(b.join(i/65,riders[i/65],b.entry));
 if(i%40===0&&i>500)b.steer(0,Math.cos(i),Math.sin(i),true);
 if(i===1600)assert(!b.join('excess','kitten',b.entry));
 b.step(i%7===0?.1:1/60);
 const snap=b.snapshot();compression=Math.max(compression,snap.compression);
 for(const {id,position,phase,height} of snap.riders){
  assert([...position,height].every(Number.isFinite));
  if(!['air','compress'].includes(phase))continue;
  assert(Math.hypot(position[0]-b.center[0],position[2]-b.center[2])<=1.6801);
  maxima[id]=Math.max(maxima[id],height);
  for(const {id:j,position:q,phase:k} of snap.riders){
    if(j<=id||k==='enter')continue;
    const gap=Math.hypot(q[0]-position[0],q[1]-position[1],q[2]-position[2]);
    minClear=Math.min(minClear,gap);
    worstCrowd=Math.max(worstCrowd,b.get(id).width+b.get(j).width-gap);
  }
 }
}
assert(maxima[0]>maxima[1]&&maxima[1]>maxima[2]&&maxima[0]<2.1);
assert(compression>.1&&compression<.27);
assert(worstCrowd<.001);
const landings=b.snapshot().landings;
assert(landings>1200);
for(let i=0;i<6;i++)assert(b.leave(i));
const landed=new Set();
for(let i=0;i<220;i++){
 b.step(1/60);
 for(const rider of b.snapshot().riders){
  if(rider.phase==='done'){
    const [x,y,z]=rider.position;
    assert(Math.abs(y-terrain.heightAt(x,z))<.02);
    assert(!solids.contacts(x,y,z,.3,.17).length);
    landed.add(rider.id);
  }
 }
}
assert(landed.size===6&&b.size===0);
const habitat=createHabitats(terrain,solids,cfg.size,cfg.seed);
const p=createParty({terrain,camera,solids,random,sound});
assert(!p.start([3,0,2],'perched'));
assert(!p.start([0,6,2],'flapping'));
assert(!p.start([0,6,2],{state:'perched',velocity:[1,0,0]}));
let reactions=0;
const birds=habitat.sites.filter(s=>s.kind==='nest'||s.kind==='tree');
for(const perch of birds){
 assert(p.start(perch.position,'perched'));
 for(let i=0;i<90;i++)p.step(1/60);
 assert(camera.position.toArray().every(Number.isFinite));
 assert(p.stop());
}
const perch=[5,4,6];
const friends=[{id:'cat',position:[5,.08,1],react:()=>reactions++}];
assert(p.start(perch,'perched'));
for(let i=0;i<20;i++)p.step(1/60,friends);
assert.equal(p.snapshot().partner,'cat');
assert(p.next()&&p.snapshot().partner===null);
assert(p.next()&&p.snapshot().partner==='cat');
for(let cycle=0;cycle<160;cycle++){
 while(Math.abs(p.snapshot().beat)>.10)p.step(.02,friends);
 assert(p.launch()&&!p.launch());
 for(let i=0;i<80;i++)p.step(1/60,friends);
}
assert.equal(p.snapshot().hits,reactions);
assert(reactions>130);
const distinct=new Set(p.snapshot().palette);
assert(distinct.size>=5);
p.step(.05,[]);
assert.equal(p.snapshot().partner,null);
assert(p.stop()&&!p.active&&!p.launch());
console.log(JSON.stringify({riders,maxima,compression,minClear,worstCrowd,landings,safeLandings:landed.size,perches:birds.length,reactions,points:p.snapshot().points,sounds,distinctInLast16:distinct.size},null,2));
