import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 const read=()=>p.evaluate(()=>alpine.inspect())
 await p.click('#gates')
 await p.evaluate(()=>{
 let current
 function drive(){
 const {state:q,active}=alpine.inspect()
 const g=[0,-5,4,-4,4,6,-2,-6,3,0][q.gate]||0
 const e=g-q.x-q.heading*q.v*.36
 const next=!active||Math.abs(e)<.58?null:e<0?'ArrowLeft':'ArrowRight'
 if(next!==current){
 if(current)window.dispatchEvent(new KeyboardEvent('keyup',{code:current}))
 if(next)window.dispatchEvent(new KeyboardEvent('keydown',{code:next}))
 current=next
 }
 if(active)requestAnimationFrame(drive)
 }
 drive()
 })
 const run=[]
 for(const s of [15,50,67,91,117,169,203,239,260,282,319,351,385,412,430,451,457]){
  await p.waitForFunction(s=>alpine.inspect().state.s>=s,s)
  if(s===117||s===319)await p.keyboard.down('KeyV')
  await p.waitForTimeout(90)
  const r=await read()
  run.push(r)
  await p.screenshot({path:'proof/course-'+s+'.jpg',quality:90})
  if(s===117||s===319)await p.keyboard.up('KeyV')
 }
 await p.waitForFunction(()=>alpine.inspect().state.complete)
 const finish=await read()
 writeFileSync('proof/course.json',JSON.stringify({finish,run,errors},null,2))
 console.log(finish.state.score,errors)
 assert.equal(finish.state.score,10);assert(!errors.length)
}finally{await b.close()}
