import * as T from 'three'
import {tubeRoute,bore} from '../src/tube.js'
import {flumeRide} from '../src/flume.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const curve=tubeRoute(),camera=new T.PerspectiveCamera(68),water=-.11
camera.position.set(-3.6,6.51,-1.04)
const results=[]
for(const hz of [30,60,120,144]){
 let hits=[],frame,prev,ms=0,drift=0,turn=0,peak=0
 const ride=flumeRide(curve,water,p=>hits.push(p.toArray())).create([-3.6,6.04,-1],camera,false)
 do{
 frame=ride.advance(1/hz);ms+=1000/hz
 if(ride.progress>0&&ride.progress<1){
 const radial=frame.camera.distanceTo(curve.getPointAt(ride.progress))
 drift=Math.max(drift,radial)
 assert(radial+.30<bore)
 }
 if(prev)turn=Math.max(turn,prev.angleTo(frame.rotation))
 prev=frame.rotation.clone();peak=Math.max(peak,ride.speed)
 assert(ms<7000)
 }while(!frame.done)
 assert.equal(hits.length,1)
 if(results.length)assert.deepEqual(results[0].hits,hits)
 assert(Math.abs(hits[0][0])<4&&Math.abs(hits[0][2]+10.15)<3.7&&turn<.4)
 results.push({hz,ms,drift,turn,peak,hits})
}
fs.writeFileSync('../../09_Verification/worldforge/FG-RES-003/motion.json',JSON.stringify(results,null,2))
console.log(results[0])
