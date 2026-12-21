import {twoBone} from '../../../../MotionForge/two-bone.mjs'
import {Vector3} from 'three'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {solve} from '../src/kinematics.js'
import {solve as original} from '../../../MF-ALP-005/lab/src/kinematics.js'
import {drive} from './drive.mjs'
const v=(...x)=>new Vector3(...x)
const root=v(0,0,0),pole=v(0,0,1),end=v(.6,0,0)
const joint=twoBone(root,end,pole,.4,.4)
assert(Math.abs(joint.distanceTo(end)-.4)<1e-10&&joint.z>0)
assert.deepEqual(pole,v(0,0,1))
assert.throws(()=>twoBone(root,end,end,.4,.4))
assert.throws(()=>twoBone(root,end,pole,.1,.2))
let poses=0,delta=0
drive(q=>{
 const a=solve(q),b=original(q)
 for(const id of Object.keys(a))delta=Math.max(delta,a[id].distanceTo(b[id]))
 poses++
})
assert.equal(delta,0)
writeFileSync('proof/ik.json',JSON.stringify({poses,delta,unreachable:'rejected',degenerate:'rejected'}))
