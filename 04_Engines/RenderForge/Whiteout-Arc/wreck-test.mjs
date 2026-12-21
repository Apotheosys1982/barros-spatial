import {wreckage} from './wreck.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const far=[18,0,18]
async function test(){
 const w=await wreckage([[1.25,2,0,.2,4,40]],()=>{})
 for(let i=0;i<8;i++){
  const model=new T.Group();model.position.set(0,2,i*2);w.spawn({model,i})
 }
 assert.equal(w.stats().wrecks,7)
 let low=10,rotation=0,wall=0
 const tick=p=>{w.step(1/60,p);for(const x of w.dump()){
  low=Math.min(low,x.p.y);wall=Math.max(wall,x.p.x);rotation=Math.max(rotation,Math.abs(x.q.x))
 }}
 for(let i=0;i<600;i++)tick(far)
 const settled=w.stats();const orig=w.dump()[0].p
 for(let i=0;i<105;i++){let p=w.dump()[0].p;tick([p.x-.51,0,p.z])}
 const moved=w.dump()[0].p.x-orig.x
 for(let i=0;i<540;i++)tick(far)
 const result={settled,low,rotation,moved,wall,...w.stats(),poses:w.dump()}
 console.log({...result,poses:undefined})
 w.free()
 assert.ok(low>.22&&rotation>.2&&moved>.06&&wall<.97&&settled.sleeping===7&&result.sleeping===7&&result.nudges>0&&result.bounces>=7)
 return result
}
const r=await test();assert.deepEqual(await test(),r)
fs.writeFileSync('proof/physics.json',JSON.stringify(r,null,2))
