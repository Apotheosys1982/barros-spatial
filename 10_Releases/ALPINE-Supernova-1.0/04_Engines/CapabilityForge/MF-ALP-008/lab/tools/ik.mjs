import {twoBone} from '../../../../MotionForge/two-bone.mjs'
import {Vector3} from 'three'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {solve} from '../src/kinematics.js'
import {solve as original} from '../../../MF-ALP-006/lab/src/kinematics.js'
import {drive} from './drive.mjs'
const v=(...x)=>new Vector3(...x)
const root=v(0,0,0),pole=v(0,0,1),end=v(.6,0,0)
const joint=twoBone(root,end,pole,.4,.4)
assert(Math.abs(joint.distanceTo(end)-.4)<1e-10&&joint.z>0)
assert.deepEqual(pole,v(0,0,1))
assert.throws(()=>twoBone(root,end,end,.4,.4))
assert.throws(()=>twoBone(root,end,pole,.1,.2))
let poses=0,delta=0,hipRise=0,maxSegmentError=0,boardShift=0
drive(q=>{
 const a=solve(q),b=original(q)
 for(const id of Object.keys(a))delta=Math.max(delta,a[id].distanceTo(b[id]))
 if(q.grab===1)hipRise=Math.max(hipRise,a.Pelvis.z-b.Pelvis.z)
 if(!q.edge)boardShift=Math.max(boardShift,a.Nose.distanceTo(b.Nose))
 for(const hand of ['Left','Right'])for(const [u,v,len] of [['Shoulder','Elbow',.312],['Elbow','Wrist',.28],['Hip','Knee',.453],['Knee','Ankle',.438]]){
   maxSegmentError=Math.max(maxSegmentError,Math.abs(a[hand+u].distanceTo(a[hand+v])-len))
 }
 poses++
})
assert(delta>0&&hipRise>.03&&maxSegmentError<1e-7&&boardShift<1e-7)
writeFileSync('proof/ik.json',JSON.stringify({poses,delta,hipRise,maxSegmentError,boardShift,unreachable:'rejected',degenerate:'rejected'}))
