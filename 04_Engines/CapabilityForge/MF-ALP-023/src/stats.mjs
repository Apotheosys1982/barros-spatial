import fs from 'node:fs'
import assert from 'node:assert/strict'
const out={}
for(const phase of ['before','after']){
 const rows=JSON.parse(fs.readFileSync('proof/contact-'+phase+'.json'))
 const report=out[phase]={}
 for(const who of ['male','female','base']){
 const cases=rows.filter(p=>p.athlete===who)
 const min=p=>Math.min(...p.gaps.slice(2,-2)),max=p=>Math.max(...p.gaps.slice(2,-2))
 const tip=p=>p.gaps[15]
 const score=g=>({n:g.length,low:Math.min(...g.map(min)),high:Math.max(...g.map(max)),tail:Math.max(...g.map(tip)),rearHalf:Math.max(...g.flatMap(p=>p.gaps.slice(8,14)))})
 const bad=cases.filter(p=>max(p)>11||min(p)<-13)
 console.log(phase,who,score(cases),score(cases.slice(0,3)),bad.length)
 if(phase==='after')for(const p of bad.slice(0,3))console.log(cases.indexOf(p),p.course,p.s.toFixed(2),p.gaps.join(' '))
 report[who]={all:score(cases),powderTuck:score(cases.slice(0,3)),untucked:score(cases.slice(3,6)),takeoffs:score(cases.filter((p,i)=>i>=16&&((i-16)%22===0||(i-16)%22>=5)))}
 assert(cases.length===122&&cases.every(p=>p.gaps.length===16&&p.gaps.every(Number.isFinite)))
 }
}
fs.writeFileSync('proof/contact.json',JSON.stringify(out,null,2))
