import {studies,sample} from '../MotionForge.mjs'
for(const [id,l] of Object.entries(studies)){
 let worst=[0],jump=[0],last,bad=new Set()
 for(let j=0;j<=(l.length-1)*60;j++){
 const s=sample(l,j/(l.length-1)/60)
 for(const [k,n] of Object.entries(s.nodes)){
 const r=n.q.angleTo(last?.[k].q||n.q)*57.3
 const d=n.p.distanceTo(last?.[k].p||n.p)
 if(r>worst[0])worst=[+r.toFixed(2),k,j]
 if(d>jump[0])jump=[+d.toFixed(3),k,j]
 }
 last=s.nodes
 for(const k of s.support.warnings)bad.add(k)
 if(j===0&&id>='G')console.log(s.contacts.map(c=>[c.joint,c.result?.angle,c.error]),s.support.samples.filter(c=>c.active).map(c=>c.id).join(','))
 }
 console.log(id,worst,jump,[...bad].join(','))
}
