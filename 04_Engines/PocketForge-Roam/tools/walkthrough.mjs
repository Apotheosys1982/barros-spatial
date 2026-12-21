import {open} from './browser.mjs'
import {journey,done} from './route.mjs'
import {record} from './movie.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {p,b}=await open('Lanternwood',1280,720),marks=[]
const wait=ms=>p.waitForTimeout(ms),click=k=>p.locator(k).click({timeout:4000}),shot=name=>p.screenshot({path:'evidence/'+name+'.jpg',quality:90})
try{
 await p.evaluate(async()=>document.querySelector('.art img').decode())
 const finish=await record(p,'Journey',true),start=Date.now()
 await wait(2450);await click('nav button:first-child');await wait(1700);await shot('arrival')
 for(const id of journey){
  const {to,label,here,close}=await p.evaluate(id=>{
   const o=game.current.byId.get(id)
   return {to:o.to,label:o.label,here:game.state.map,close:document.querySelector('.prompt').innerText.includes(o.label)&&!document.querySelector('.prompt').hidden}
  },id)
  const tag=p.locator('.tag').getByText(label,{exact:true})
  let used='Journal'
  if(close){used='action';await click('.prompt')}
  else if(await p.getByRole('button',{name:label,exact:true}).first().isVisible()){
   try{await p.getByRole('button',{name:label,exact:true}).first().click({timeout:1050});used='marker'}catch{}
  }
  if(used==='Journal'){
   await click('.tools button:first-child');await wait(510)
   await p.locator('.journal button').filter({hasText:label}).first().click({timeout:2300})
  }
  await p.waitForFunction(to=>to?game.state.map===to:game.paused,to||null,{timeout:8800})
  console.log(id,used)
  marks.push({id,used,here,seconds:(Date.now()-start)/1000})
  if(to){
   await wait(1430);await shot('walk-'+to)
  }else{
   await wait(id==='lens'||id==='post'||id==='brass'?3520:1920)
   await click('.panel .primary')
   if(id==='lens'){await wait(3500);await shot('finale');await click('.panel .primary')}
   if(done[id])assert(await p.evaluate(k=>!!game.state.flags[k],done[id]))
   await wait(830)
  }
 }
 await wait(1280);await finish()
 fs.writeFileSync('evidence/journey.json',JSON.stringify({marks,state:await p.evaluate(()=>game.Serialize())},null,1))
}finally{await b.close()}
