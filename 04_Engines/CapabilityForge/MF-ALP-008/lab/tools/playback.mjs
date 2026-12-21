import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[],log={errors}
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.click('#park');await p.click('#freestyle')
 await p.keyboard.down('w')
 await p.waitForFunction(()=>alpine.inspect().state.s>45)
 await p.keyboard.press('Escape')
 const before=await p.evaluate(()=>JSON.stringify([alpine.inspect().state,localStorage]))
 await p.click('#cinemaDemo')
 await p.click('#roll')
 await p.selectOption('#lens','aerial')
 const seeks=await p.evaluate(()=>{
   const save=t=>{
    const s=document.querySelector('#scrub')
    s.value=t;s.dispatchEvent(new Event('input'));return alpine.cinema.state
   }
   return [2944,1700,2944,3046].map(save)
 })
 assert.deepEqual(seeks[0],seeks[2]);assert.equal(seeks[0].grabbing,'Weddle');assert.equal(seeks[0].grab,1)
 assert.equal(seeks[3].height,0)
 await p.click('#closeCut')
 assert.equal(await p.evaluate(()=>JSON.stringify([alpine.inspect().state,localStorage])),before)
 log.seek=seeks.map(q=>[q.ticks,q.height,q.grab]);log.livePreserved=true
 await p.click('#resume');await p.keyboard.up('w');await p.keyboard.down('w')
 await p.waitForFunction(()=>alpine.inspect().state.complete,null,{timeout:45000})
 await p.keyboard.up('w')
 const final=await p.evaluate(()=>alpine.inspect().state)
 assert.equal(final.mode,'freestyle');assert(final.style>0)
 await p.reload();await p.waitForFunction(()=>window.alpine)
 await p.click('#lastRun')
 const replayed=await p.evaluate(t=>{const c=alpine.cinema;c.play(false);return c.seek(t).q},final.ticks)
 assert.deepEqual(replayed,final);log.final=final
 const dl=p.waitForEvent('download');await p.click('#exportLap');const saved=await dl
 await saved.saveAs('proof/park-run.json')
 await p.click('#closeCut')
 await p.setInputFiles('#fileLap','proof/park-run.json')
 await p.waitForFunction(()=>alpine.cinema.active)
 assert.deepEqual(await p.evaluate(t=>alpine.cinema.seek(t).q,final.ticks),final)
 log.imported=true;assert.deepEqual(errors,[])
 writeFileSync('proof/playback.json',JSON.stringify(log,null,2))
 console.log('Scrub, resume, final, export and import passed',final.style)
}finally{await b.close()}
