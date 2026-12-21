import assert from 'node:assert/strict';
import {createTagScore} from '../src/tag-score.js';

const previous = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
const install = descriptor => Object.defineProperty(globalThis,'localStorage',{configurable:true,...descriptor});

try {
  const records = new Map();
  install({value: {getItem:key=>records.get(key),setItem:(key,val)=>records.set(key,val)}});
  const s = createTagScore();
  assert.deepEqual(s.snapshot(),{points:0,best:0,combo:0,remaining:0,tags:0,collection:[],sets:0,last:null});
  const tag = (species,pounce=false) => s.award({species,pounce});
  assert.deepEqual(tag('rabbit'),{species:'rabbit',points:100,pounce:false,combo:1,set:false});
  s.update(9.95);
  assert.equal(tag('rabbit',true).points,300);
  assert.equal(s.snapshot().remaining,10);
  assert.deepEqual(s.snapshot().collection,['rabbit']);
  assert.equal(tag('squirrel').points,450);
  assert.deepEqual(tag('bird',true),{species:'bird',points:1500,pounce:true,combo:4,set:true});
  assert.deepEqual(s.snapshot().collection,[]);
  assert.equal(s.snapshot().sets,1);
  assert.equal(s.snapshot().points,2350);
  assert.equal(tag('squirrel').points,750);
  assert.equal(tag('bird').points,1000);
  assert.equal(s.snapshot().combo,5);
  for (let i=0;i<600;i++) s.update(1/60);
  assert.equal(s.snapshot().remaining,0);
  assert.equal(s.snapshot().combo,0);
  assert.equal(tag('rabbit').points,600);
  assert.equal(s.snapshot().sets,2);
  assert.equal(s.snapshot().tags,7);
  const copy = s.snapshot();
  copy.collection.push('squirrel');
  copy.last.points = 0;
  assert.equal(s.snapshot().last.points,600);
  assert.deepEqual(s.snapshot().collection,[]);
  assert.throws(()=>tag('raccoon'),RangeError);
  const next = createTagScore();
  assert.equal(next.snapshot().points,0);
  assert.equal(next.snapshot().best,4700);
  install({get(){ throw new Error('Storage unavailable'); }});
  const offline = createTagScore();
  offline.award({species:'bird'});
  offline.update(11);
  assert.equal(offline.snapshot().best,200);
  assert.equal(offline.snapshot().combo,0);
  console.log('Passed scoring, timer, set bonuses, snapshots and restricted storage');
} finally {
  if(previous) install(previous);
  else delete globalThis.localStorage;
}
