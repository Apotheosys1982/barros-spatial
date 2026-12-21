import {readFileSync,writeFileSync} from 'node:fs'
import {tick,start} from '../src/state.js'
import {race,replay} from '../src/ghost.js'
import assert from 'node:assert/strict'
import * as prior from '../../../MF-ALP-006/lab/src/state.js'
const data=JSON.parse(readFileSync('../../MF-ALP-006/lab/proof/inputs.json')).finishState
const keys=data.keys,held=new Set(),q=start('gates',0,'Mountain','ridge'),old=prior.start('gates',0,'Mountain','ridge')
let k=0
const race1=race(q)
while(!q.complete&&q.ticks<5000){
 while(keys[k]?.[0]===q.ticks){
  const [,,,code,on]=keys[k++];held[on?'add':'delete'](code)
 }
 const u={steer:+held.has('ArrowRight')-held.has('ArrowLeft'),tuck:held.has('KeyW')}
 tick(q,u);prior.tick(old,u);race1.step(q,u)
}
console.log(q.score,q.ticks,q.style,old.ticks,keys.length)
assert.equal(q.ticks,3932);assert.equal(q.score,15);assert.equal(old.ticks,q.ticks)
assert.equal(q.style,2100)
const lap=race1.tape(q)
writeFileSync('../archive/Recovered-006.json',JSON.stringify({keys,old,lap}))
// Create a separate rival with displaced lines, using only real controller commands.
const b=start('gates',0,'Mountain','ridge'),r=race(b)
while(!b.complete&&b.ticks<5500){
 const g=prior.gatesFor(b)[b.gate],err=(g?g.x-1.28:0)-b.x-b.heading*b.v*.35
 const u={steer:Math.abs(err)<.58?0:Math.sign(err),tuck:b.s<30||b.s>213&&b.s<238}
 tick(b,u);r.step(b,u)
}
console.log(b.score,b.ticks,replay(lap).events.filter(e=>e.name==='LandingCompleted'))
writeFileSync('src/showcase.json',JSON.stringify({lap,opponent:r.tape(b)}))
