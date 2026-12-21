import {writeFileSync} from 'node:fs'
import {tick,start,reversal} from '../src/state.js'
import {solve,dims} from '../src/kinematics.js'
import assert from 'node:assert/strict'
const q=start(),frames=[],errors={length:0,contact:0,peakFrameDelta:0},events=[]
let last
function check(p){
 const dist=(a,b,length)=>errors.length=Math.max(errors.length,Math.abs(p[a].distanceTo(p[b])-length))
 dist('Nose','Tail',dims.board);dist('LeftBinding','RightBinding',dims.stance)
 for(const s of ['Left','Right']){
  dist(s+'Hip',s+'Knee',dims.thigh);dist(s+'Ankle',s+'Knee',dims.shin)
  dist(s+'Shoulder',s+'Elbow',dims.upperArm);dist(s+'Elbow',s+'Wrist',dims.forearm)
  dist(s+'Ankle',s+'Binding',.093)
 }
 errors.contact=Math.max(errors.contact,Math.abs(Math.min(p.RailA.z,p.RailB.z)-q.height))
 if(last)for(const name in p)errors.peakFrameDelta=Math.max(errors.peakFrameDelta,p[name].distanceTo(last[name]))
 last=p
}
for(let i=0;i<=16*120;i++){
 const t=i/120
 if(i)tick(q,{steer:t<10?reversal(t):t<11?-.7:t<12?.7:0,
  jump:t>=12.3&&t<12.5,tuck:t>=10&&t<11.8,brake:t>=14.1},e=>events.push(e))
 const pose=solve(q);check(pose)
 if(i%4===0)frames.push(Object.fromEntries(Object.entries(pose).map(([name,p])=>[name,p.toArray().map(x=>+x.toFixed(7))])))
}
console.log(errors,events)
assert(errors.length<1e-8&&errors.contact<1e-8)
writeFileSync('control/motion.json',JSON.stringify({fps:30,dims,frames}))
writeFileSync('proof/kinematics.json',JSON.stringify({frames:frames.length,events,errors,units:'metres',frameDeltaAtHz:120},null,2))
