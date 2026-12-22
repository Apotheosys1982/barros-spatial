import {poses,evaluate,studies,sample,limits,rest,serialize,library,clearance,gap,rad,toes,joints,V,profiles} from '../MotionForge.mjs'
import {bundle} from './compile.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='proof/integrity/',base=JSON.parse(fs.readFileSync(out+'preflight.json'))
assert.deepEqual(poses.map(p=>p.id),base.ids)
for(const [id,n] of Object.entries(base.reference.local))assert.equal(rest.nodes[id].parent,n.parent,id)
fs.writeFileSync('proof/test.mjs',await bundle('src/anatomy.js',true))
const {body}=await import('../proof/test.mjs'),m=body()
assert.equal(m.islands,1)
const def=serialize(rest,poses[0],library('General'))
const edit=(k,v)=>evaluate(poses[0],undefined,0,{edits:{[k]:v}})
const reg={space:def.space,units:'metres, degrees. Controls are bounded offsets. Child frames relative to parent. Pelvis is absolute. Driven frames inherit motion.',nodes:{}}
const initial=m.deform(rest).attributes.position.array.slice()
for(const [k,n] of Object.entries(rest.nodes)){
 const axes=limits(k).map((l,i)=>{
  if(!l)return null
  return [-1,1].map(s=>{
   const trial=a=>edit(k,[0,1,2].map(j=>j===i?s*a:0))
   const f=trial(Math.min(l,12)),cap=trial(l),beyond=trial(l+26)
   const bounded=cap.nodes[k].q.angleTo(beyond.nodes[k].q)<1e-6
   return {travel:n.q.angleTo(f.nodes[k].q)/rad,bounded,rejected:beyond.blocked}
  })
 })
 const children=Object.keys(rest.nodes).filter(t=>rest.nodes[t].parent===k)
 reg.nodes[k]={...def.local[k],children,landmark:n.p.toArray(),axes,baseline:base.observations[k]??null}
}
const result={at:new Date(),units:'m, degrees. Clearance below zero is a screening flag. Body capsules exclude connected parts. Plane test uses deformed vertices, board proxy has finite width. Temporal mesh samples at quarters. Support proximity within 12 mm. Slide measured between consecutive anchors with identical prescribed targets.',mesh:[m.count,m.triangles,m.islands],postures:{},trials:{},toeChecks:{}}
for(const side of ['Left','Right'])for(const [toe] of toes){
 for(const j of joints(toe).slice(0,-1)){
  const k=side+toe+j,f=edit(k,[-19,0,0]),tip=side+toe+'Tip',delta=f.nodes[tip].p.distanceTo(rest.nodes[tip].p)
  for(const sd of ['Left','Right'])for(const [other] of toes)if(sd!==side||other!==toe)assert.deepEqual(f.nodes[sd+other+'Tip'],rest.nodes[sd+other+'Tip'])
  const pos=m.deform(f).attributes.position.array
  let d=0
  for(let i=0;i<pos.length;i+=3)d=Math.max(d,Math.hypot(pos[i]-initial[i],pos[i+1]-initial[i+1],pos[i+2]-initial[i+2]))
  result.toeChecks[k]={delta,skin:d};assert(d>.001&&delta>.001,k)
 }
}
function screen(f){
 const n=f.nodes
 const parts=[]
 for(const side of ['Left','Right']){
  for(const [a,b,r] of [['Shoulder','Elbow',.043],['Elbow','Wrist',.032],['Wrist','MiddleMCP',.020],['Hip','Knee',.063],['Knee','Ankle',.042],['Ankle','Forefoot',.032]]){
   parts.push([side+a,side+b,r])
  }
 }
 parts.push(['Pelvis','Thorax',.091],['Thorax','Cervical',.09],['UpperCervical','Head',.072])
 let minimum=1,pair
 for(const [i,[a,b,r]] of parts.entries())for(const [c,d,t] of parts.slice(i+1)){
  if(c===b||d===a||(/Hip/.test(a)&&c==='Pelvis')||(/Shoulder/.test(a)&&c==='Thorax')||(a==='Thorax'&&c==='UpperCervical'))continue
  const m=gap(...[a,b,c,d].map(k=>n[k].p))-r-t
  if(m<minimum){minimum=m;pair=[a,c]}
 }
 return {minimum,pair}
}
function mesh(f){
 const a=m.deform(f).attributes.position.array,plane=V(0,1,0).applyAxisAngle(V(1,0,0),f.edge*rad),v=V()
 let low=1,key,wall=1,seat=1
 for(let i=0;i<a.length;i+=3){
  v.fromArray(a,i);if(f.support.wall)wall=Math.min(wall,f.support.wall-v.z)
  if(f.support.seat&&v.z-f.support.seatZ<-.28&&v.z-f.support.seatZ>-.65&&Math.abs(v.x)<.25)seat=Math.min(seat,v.y-f.support.seat)
  if(f.board&&(Math.abs(v.z*plane.y-(v.y-f.air)*plane.z)>.155||Math.abs(v.x)>.778))continue
  const h0=v.dot(plane)-f.air*plane.y
  // Only a 12 mm solid under the deck. Fingers wrap around the lower face.
  const h=f.board?Math.max(h0,-.012-h0,Math.abs(v.z*plane.y-(v.y-f.air)*plane.z)-.155):h0
  if(h<low){low=h;key=m.keys[m.ids[i/3*4]]}
 }
 return {low,key,seat,wall}
}
function measure(f){
 const n=f.nodes
 let lengthError=0
 for(const [k,{p,q,parent}] of Object.entries(n)){
  assert(p.toArray().every(Number.isFinite)&&Math.abs(q.length()-1)<1e-6)
  if(parent)lengthError=Math.max(lengthError,Math.abs(p.distanceTo(n[parent].p)-rest.nodes[k].p.distanceTo(rest.nodes[parent].p)))
 }
 assert(lengthError<1e-7)
 const bend=(a,b,c)=>n[b].p.clone().sub(n[a].p).angleTo(n[c].p.clone().sub(n[b].p))/rad
 const limbs=['Left','Right'].map(s=>({
  knee:bend(s+'Hip',s+'Knee',s+'Ankle'),elbow:bend(s+'Shoulder',s+'Elbow',s+'Wrist'),wrist:bend(s+'Elbow',s+'Wrist',s+'Hand'),clavicle:n[s+'Clavicle'].q.angleTo(n.Thorax.q)/rad,
  thumb:n[s+'ThumbTip'].p.distanceTo(n[s+'IndexTip'].p),digitClearance:clearance(n,s).minimum,
  foot:n[s+'Ankle'].q.angleTo(n[s+'Forefoot'].q)/rad,hallux:n[s+'HalluxMTP'].q.angleTo(n[s+'Forefoot'].q)/rad
 }))
 const {loads,com,margin,warnings,samples}=f.support
 return {lengthError,limbs,spine:['Lumbar','Thorax','Cervical','Head'].map(k=>n[k].q.angleTo(n[n[k].parent].q)/rad),com,margin,loads,warnings,clearance:screen(f),sites:samples.filter(a=>a.active).map(({id,gap,alignment})=>({id,gap,alignment})),target:Math.max(...f.contacts.map(c=>c.error)),locked:f.contacts.filter(c=>c.normal).map(c=>c.result.locked)}
}
for(const p of poses){
 const f=evaluate(p),r=result.postures[p.id]={...measure(f),geometry:mesh(f)}
 if(r.geometry.low<-.001||r.geometry.seat<-.001||r.clearance.minimum<0||r.warnings.length) console.log(p.name,r.geometry.low.toFixed(3),r.geometry.key,r.geometry.seat.toFixed(3),r.clearance.minimum.toFixed(3),r.clearance.pair.join('/'),r.warnings.join())
}
const runs={...studies}
for(const pose of poses.slice(27,30))runs[pose.name]=studies.D.map((p,i)=>i===7?pose:i===8?{...pose,edge:pose.edge*.62,air:.53}:p)
for(const [id,l] of Object.entries(runs)){
 const r=result.trials[id]={frames:0,path:l.map(p=>p.name),rotation:0,delta:0,drift:0,contactPairs:0,stretch:0,warningFrames:0,meshSamples:0,minimum:1,clearance:1,active:[],maxTarget:0,wall:1,seat:1}
 let last
 const coords=(f,n)=>n.clone().sub(V(0,f.air,0)).applyAxisAngle(V(1,0,0),-f.edge*rad)
 for(let j=0;j<=(l.length-1)*60;j++){
  const f=sample(l,j/60/(l.length-1)),o=measure(f)
  r.frames++;
  if(!r.wristRange)r.wristRange={bend:0}
  r.wristRange.bend=Math.max(r.wristRange.bend,...o.limbs.map(q=>q.wrist))
  r.stretch=Math.max(r.stretch,o.lengthError)
  if(o.warnings.length)r.warningFrames++
  r.maxTarget=Math.max(r.maxTarget,o.target)
  if(j%15===0 && (id.length===1 || (j>=360&&j<=540))){
   const v=mesh(f);r.meshSamples++;r.wall=Math.min(r.wall,v.wall);r.seat=Math.min(r.seat,v.seat)
   if(v.low<r.minimum){r.minimum=v.low;r.where=[j,v.key]}
  }
  if(j%60===0)r.active.push({name:l[j/60].name,sites:o.sites,margin:o.margin,loads:o.loads})
  if(o.clearance.minimum<r.clearance){r.clearance=o.clearance.minimum;r.pair=[j,...o.clearance.pair]}
  if(last){
   for(const [k,n] of Object.entries(f.nodes)){
    r.rotation=Math.max(r.rotation,n.q.angleTo(last.nodes[k].q)/rad)
    r.delta=Math.max(r.delta,n.p.distanceTo(last.nodes[k].p))
   }
   for(const c of f.contacts){
    const prior=last.contacts.find(p=>p.joint===c.joint&&p.kind===c.kind)
    if(prior&&c.kind!=='target'&&coords(f,c.goal).distanceTo(coords(last,prior.goal))<1e-8){
     r.contactPairs++
     r.drift=Math.max(r.drift,coords(f,f.nodes[c.joint].p).distanceTo(coords(last,last.nodes[c.joint].p)))
    }
   }
  }
  last=f
 }
 console.log(id,r.minimum.toFixed(4),r.where,r.clearance.toFixed(3),r.pair,r.drift.toFixed(5),r.wall.toFixed(4),r.seat.toFixed(4))
}
result.soleGuard=edit('LeftHalluxMTP',[50,0,0]).blocked
assert(result.soleGuard.includes('Left sole'))
for(const [file,data] of [['anatomy',reg],['whole-body',result]])fs.writeFileSync(out+file+'.json',JSON.stringify(data,(k,v)=>typeof v==='number'?+v.toFixed(9):v,2))
