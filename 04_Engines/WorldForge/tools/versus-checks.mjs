import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene} from 'three';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {resolveMotionSettings} from '../../MotionForge/settings.js';
import {createVersus} from '../src/versus.js';
import {createWildlife} from '../src/wildlife.js';

const defaults=JSON.parse(readFileSync(new URL('../../MotionForge/controller.json',import.meta.url)));
const flat={heightAt:()=>0,size:[100,100]};
const match=createVersus(new Scene(),resolveMotionSettings(defaults),createCollisionWorld(flat));
const events=[];
const wildlife=createWildlife({...flat,pool:null},tag=>{
  events.push(tag);
  match.award(tag);
});
match.start([0,0,7.4],'lynx');
for(let i=0;i<31;i++)match.advance(.1,[],false);
assert.equal(match.snapshot().state,'running');
const tag=(animal,hunter)=>{
  const other=[20,0,20];
  wildlife.update(.016,hunter==='player'?animal.position:other,hunter==='player',false,[],
    hunter==='rival'?animal.position:other);
};
let animals=wildlife.stats().animals;
tag(animals.find(a=>a.species==='bird'),'player');
animals=wildlife.stats().animals;
tag(animals.find(a=>a.species==='rabbit'&&a.state!=='respawning'),'rival');
assert.equal(events[0].hunter,'player');
assert.equal(events[1].hunter,'rival');
assert.equal(match.snapshot().player,250);
assert.equal(match.snapshot().opponent,100);
assert.equal(wildlife.stats().animals.filter(a=>a.state==='respawning').length,2);
const before=match.snapshot();
match.advance(20,animals,true);
assert.deepEqual(match.snapshot(),before);
for(let i=0;i<610;i++)match.advance(.1,[],false);
assert.equal(match.snapshot().state,'finished');
assert.equal(match.award({species:'bird',hunter:'rival'}),undefined);
assert.equal(match.snapshot().opponent,100);
match.stop();
assert.equal(match.snapshot().state,'idle');
console.log('PASS shared wildlife scored once per catch, bird reward, rival reward, pause and expiry');
