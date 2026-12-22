import {bundle} from './compile.mjs'
import {poses,evaluate,V,digits,stages,handStudy} from '../MotionForge.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
fs.writeFileSync('proof/test.mjs',await bundle('src/anatomy.js',true))
const {body}=await import('../proof/test.mjs'),m=body(),results={}
for(let i of [44,40,41,47,48,26,27,28,29]){
 const state=evaluate(poses[i]),p=m.deform(state).attributes.position
 for(const c of state.contacts.filter(c=>c.normal)){
  const side=c.joint.slice(0,-5)
  const record=results[poses[i].name+' '+side]={}
  for(const [name] of digits){
   let min=1,amount=0
   const label=m.keys.indexOf(side+name+stages(name)[0])
   for(const [k] of m.cuffs[c.joint])if(m.region[k]===label){
    const v=V().fromBufferAttribute(p,k).sub(c.point),d=v.dot(c.normal),y=v.dot(c.distal)
    const gap=c.kind==='support'?-d:Math.max(-d,y-.012,-y)
    min=Math.min(min,gap);amount++
   }
   assert(amount>50)
   record[name]=+min.toFixed(6)
  }
 }
}
console.log(results)
for(const row of Object.values(results))for(const value of Object.values(row))assert(Math.abs(value)<=.00005)
fs.writeFileSync('proof/integrity/pads.json',JSON.stringify(results,null,2))
