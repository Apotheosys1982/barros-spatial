import {open} from './open.mjs'
import fs from 'node:fs'
const folder='proof/'+process.argv[2]
fs.mkdirSync(folder,{recursive:true})
await open(async p=>{
 const result=await p.evaluate(()=>{
 const {poses,evaluate,ink,canvas}=foundation
 const out={},stats={}
 for(const [i,name] of [[44,'Wheel'],[40,'Dog'],[41,'Cobra'],[47,'Plank'],[48,'Quadruped'],[26,'Weddle'],[27,'Indy'],[28,'Melon'],[29,'Stalefish'],[46,'Overhead']]){
  if(!poses[i])continue
  const s=evaluate(poses[i]),r=poses[i].hands[1]&&!poses[i].hands[0],side=r?'Right':'Left',sign=r?-1:1
  const [e,w,h]=['Elbow','Wrist','Hand'].map(k=>s.nodes[side+k])
  const palm=w.p.clone().set(-sign,0,0).applyQuaternion(w.q),finger=h.p.clone().sub(w.p).normalize()
  stats[name]={wrist:w.p.toArray(),palm:palm.toArray(),finger:finger.toArray(),bend:w.p.clone().sub(e.p).angleTo(finger)*180/Math.PI,relative:e.q.clone().invert().multiply(w.q).toArray()}
  for(let [j,yaw] of [-90,-52].entries()){
   const c=canvas(420,370)
   const ctr=w.p.clone().lerp(h.p,s.board?1.9:1.1);ctr.y+=s.board?0:.068
   ink.draw(c.getContext('2d'),s,1,{span:.31,ctr,yaw:r?yaw:-yaw,tilt:7},420,370)
   out[name+j]=c.toDataURL()
  }
 }
 return {out,stats}
 })
 fs.writeFileSync(folder+'/wrist.json',JSON.stringify(result.stats,null,2))
 for(const [k,data] of Object.entries(result.out))fs.writeFileSync(folder+'/'+k+'.png',Buffer.from(data.split(',')[1],'base64'))
})
