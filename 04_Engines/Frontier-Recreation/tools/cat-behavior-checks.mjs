import assert from 'node:assert/strict';
import {createCatBehavior} from '../src/cat-behavior.js';

for(const hz of [30,60,144]){
  const animation=createCatBehavior();
  const observed=new Set();
  for(let frame=1;frame<51*hz;frame++){
    const pose=animation.update(1/hz);
    if(frame<8*hz) assert.equal(pose.action,'idle');
    else observed.add(pose.action);
    for(const [key,value] of Object.entries(pose)){
      if(key==='action'||key==='idleTime') continue;
      assert.ok(value>=(key==='look'?-1:0)&&value<=1, key);
    }
  }
  assert.deepEqual([...observed],['groom','inspect','yarn','nap','rest']);
  const wake=animation.update(1/hz,{interrupted:true});
  assert.equal(wake.action,'idle');
  assert.equal(wake.idleTime,0);
  assert.equal(wake.nap,0);
  const load=animation.update(1/hz,{preparing:.9,interrupted:true});
  assert.equal(load.action,'prepare');
  assert.ok(load.load>.9);
  const flight=animation.update(.114,{pouncing:true,grounded:false,gait:'airborne'});
  assert.equal(flight.action,'pounce');
  assert.ok(flight.reach>.95);
  const contact=animation.update(1/hz,{contact:true,pouncing:true,grounded:false,gait:'airborne'});
  assert.equal(contact.action,'tackle');
  assert.ok(contact.catchWeight>0);
  const landed=animation.update(.175,{grounded:true});
  assert.equal(landed.action,'recover');
  assert.ok(landed.settle>.2);
  animation.reset();
  assert.equal(animation.update(1/hz,{gait:'slide'}).action,'idle');
}
console.log('PASS 8-second threshold at 30, 60 and 144 Hz, idle rotation, interrupt, tackle and recovery');
