import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:960,height:540}})
p.on('pageerror',e=>console.log(e.message))
await p.goto('file://'+resolve('dist/index.html'))
await p.click('#start-game')
await p.evaluate(()=>worldShell.recreation.go('perch'));await p.waitForTimeout(600)
const checks=await p.evaluate(()=>{
 const {party,director}=worldShell.recreation,a=[]
 const friends=[[8,1,1],[6,0,5],[8,1,9],[17,0,4],[1,0,9],[-4,0,8]].map((position,id)=>({id,position}))
 for(let k=0;k<2;k++)for(let i=0;i<14;i++){
   const q=k?[3.89,7.04,-2.3+i*.55]:[-6+i*.74,7.04,5.31]
   party.start(q,'perched')
   party.step(.1,friends)
   const {options,aim}=party.snapshot()
   party.stop()
   a.push({q,options,aim,check:worldShell.recreation.solids.contacts(q[0],q[1]+.35,q[2],.11,.1)})
 }
 return a
})
console.log(checks.at(-5),checks[5],checks.map(({q,options})=>[q[0].toFixed(1),q[2].toFixed(1),options.length-1]))
}finally{await b.close()}
