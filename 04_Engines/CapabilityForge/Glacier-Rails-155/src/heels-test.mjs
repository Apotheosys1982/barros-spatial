import {start,tick,race,replay,posture,courses,lipsFor} from '../local/sim.mjs'
import * as previous from '../../Trick-Pad-152/local/sim.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const stats={air:[],inputs:0,seek:0,held:0,maxContact:0,old:0}
for(const athlete of ['female','male'])for(const course in courses){
 for(const [i,s] of lipsFor(course).entries()){
  for(const tap of [0,1]){
   const q={...start('free',1,'Mountain',course,'expert'),athlete,s:s-4,v:36}
   let landed
   for(let t=0;t<860;t++){
    tick(q,{tuck:true,pad:t===0?tap:0},e=>{if(e.name==='LandingCompleted')landed=e})
    if(landed)break
   }
   assert(landed)
   if(landed.lip>=0&&q.hang>=222)assert(landed.moves.replace(/[^45]/g,'').length>=2,JSON.stringify(landed))
   stats.air.push({athlete,course,i,tap,moves:landed.moves,hang:q.hang})
  }
 }
}
for(const athlete of ['male','female'])for(const code of [14,15,16,17]){
 const name=code%2?'Stalefish':'Melon'
 const q={...start('free',1,'Mountain','crown','expert'),athlete},r=race(q),frames=[]
 for(let t=0;t<120;t++){
  const u={tuck:true,pad:t===0?1:t===4?code:t===7?5:t===12?3:0}
  tick(q,u);r.step(q,u);frames.push({...q})
  if(q.grab===1){
   assert.equal(q.grabbing,name)
   assert(q.rotation&&q.flipAngle)
   if(athlete==='female'){
    stats.held++;stats.maxContact=Math.max(stats.maxContact,posture(q).meter.contact)
   }
  }
 }
 assert.equal(q.style,910)
 const rep=replay(r.tape(q))
 for(let i=119;i>=0;i-=3){
  const a=rep.at(i+1);stats.seek++
  for(const k of ['rotation','flipAngle','grab','grabbing','phase','style'])assert.equal(a[k],frames[i][k])
 }
 stats.inputs++
}
for(const at of [0,8,65]){
 const q={...start('free',1,'Mountain','crown','expert'),s:3699.8,v:36}
 const e=[]
 for(let i=0;i<720;i++)tick(q,{assist:!!at,tuck:true,pad:i===at&&at?15:0},x=>{if(x.name==='TrickCompleted')e.push(x.code)})
 assert.deepEqual(e.sort(),at===0?[]:at===8?[9]:[4,4,4,4,4,9])
}
for(const course of Object.keys(courses)){
 const q=previous.start('free',1,'Mountain',course,'expert'),record=previous.race(q),keys=[]
 for(let i=0;i<1550;i++){
  const u={tuck:true,assist:true};previous.tick(q,u);record.step(q,u)
  if(i%9===0)keys.push({...q})
 }
 const rep=replay(record.tape(q))
 for(const q of keys){
  const a=rep.at(q.ticks)
  for(const k of ['rotation','flipAngle','grab','grabbing','phase','style','s'])assert.equal(a[k],q[k])
  stats.old++
 }
}
console.log({...stats,air:stats.air.length})
fs.writeFileSync('proof/heel-trials.json',JSON.stringify(stats))
assert(stats.maxContact<.008&&stats.held>20)
