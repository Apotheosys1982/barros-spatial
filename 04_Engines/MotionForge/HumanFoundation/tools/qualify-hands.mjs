import {poses,path,sample,evaluate,gestures,handStudy,clearance,stages,digits} from '../MotionForge.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const r={time:new Date(),metric:'Segment capsule clearance in exposed phalanges, metres. Excludes common proximal web and uses 96% nominal radii.',cases:{},motion:{},tests:[],min:1}
for(const side of ['Left','Right']){
 const opposite=side==='Left'?'Right':'Left'
 const base=evaluate(poses[0])
 for(const to of handStudy){
  const name=side+to
  let prior
  const row=r.cases[name]={frames:81,clearance:1,maxDisplacement:0}
  for(let j=0;j<=80;j++){
   const f=evaluate(poses[0],undefined,0,{hands:{[side]:j===80?to:{from:'OpenHand',to,mix:j/80}}})
   const a=clearance(f.nodes,side)
   row.clearance=Math.min(row.clearance,a.minimum)
   if(prior)for(const [digit] of digits){
    const key=side+digit+'Tip'
    row.maxDisplacement=Math.max(row.maxDisplacement,f.nodes[key].p.distanceTo(prior.nodes[key].p))
   }
   prior=f
   if(j===80){
    row.grasp=f.grasps[side]
    if(row.grasp?.tips)assert(Object.values(row.grasp.tips).every(g=>g.engaged),name)
    if(row.grasp?.surface==='pinch')assert(row.grasp.engaged)
   }
  }
  assert(row.clearance>=0,name);r.min=Math.min(r.min,row.clearance)
 }
 for(const [digit] of digits){
  for(const stage of stages(digit).slice(0,3)){
   const k=side+digit+stage,f=evaluate(poses[0],undefined,0,{edits:{[k]:[0,0,30]}})
   assert(!f.blocked.length)
   const dist=base.nodes[side+digit+'Tip'].p.distanceTo(f.nodes[side+digit+'Tip'].p)
   assert(dist>.004,k)
   for(const [other] of digits)for(const sd of [side,opposite])if(sd!==side||other!==digit){
    const id=sd+other+'Tip'
    assert.deepEqual(f.nodes[id],base.nodes[id])
   }
   r.tests.push({k,delta:dist})
  }
 }
 for(const [key,v] of [['Elbow',[0,55,0]],['Wrist',[16,0,0]],['Wrist',[0,0,-26]],['ThumbCMC',[0,33,0]]]){
  const f=evaluate(poses[0],undefined,0,{edits:{[side+key]:v}})
  assert(f.nodes[side+'ThumbTip'].p.distanceTo(base.nodes[side+'ThumbTip'].p)>.002)
 }
 const bad=evaluate(poses[0],undefined,0,{edits:{[side+'IndexMCP']:[18,0,0],[side+'MiddleMCP']:[-18,0,0]}})
 assert(bad.blocked.includes(side))
}
for(const p of poses)for(const side of ['Left','Right'])assert(clearance(evaluate(p).nodes,side).minimum>=0)
for(const i of [0,8,26,27,28,29,34,38,44,47]){
 const p=poses[i],l=path(p.family,p),row=r.motion[p.id]={frames:0,min:1}
 for(let j=0;j<=(l.length-1)*60;j++){
  const f=sample(l,j/((l.length-1)*60));row.frames++
  for(const side of ['Left','Right'])row.min=Math.min(row.min,clearance(f.nodes,side).minimum)
 }
 assert(row.min>=0,p.id);r.min=Math.min(r.min,row.min)
}
console.log('checked',r.tests.length,Object.keys(r.cases).length,r.min)
fs.writeFileSync('proof/integrity/digits.json',JSON.stringify(r,null,2))
fs.writeFileSync('HandProfiles.json',JSON.stringify({digits,gestures,units:'metres and degrees',fields:['base flexion','second flexion','third flexion','spread delta','thumb opposition']},null,2))
