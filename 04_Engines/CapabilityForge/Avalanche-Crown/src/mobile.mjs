import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {mosaic} from './chrome.mjs'
import assert from 'node:assert/strict'
const mode=process.argv[2]||'web',live=mode==='live',b=await chromium.launch({channel:'chrome'}),errors=[],files=[]
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
 p.setDefaultTimeout(7000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200))})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,360))})
 await p.goto(live?'https://alpine-supernova.netlify.app/?crown=150':pathToFileURL(mode==='app'?process.env.HOME+'/Desktop/ALPINE Avalanche Crown.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href,{timeout:95000})
 await p.waitForFunction(()=>window.alpine,null,{timeout:130000})
 const photo=async key=>{const path='proof/'+mode+'-'+key+'.jpg';await p.screenshot({path,quality:90});files.push(path)}
 await p.tap('#confirm');await p.selectOption('#paceMode','expert');await p.waitForTimeout(200)
 console.log(await p.innerText('#trails'));await photo('selection')
 await p.tap('#duelFilm')
 await p.evaluate(()=>alpine.cinema.play(false))
 await photo('duel')
 await p.keyboard.press('ArrowUp');await p.waitForTimeout(350)
 const end=await p.evaluate(()=>alpine.cinema.end)
 const test=[]
 for(let [t,l] of [[360,'duel'],[1710,'chase'],[3370,'chase'],[3980,'chase'],[5710,'director'],[8100,'chase'],[10720,'chase'],[10830,'chase'],[11075,'chase'],[11140,'director'],[11350,'chase'],[11480,'chase'],...[576,475,390,315,270,240,190,100,3,0].map(n=>[end-n,'chase'])]){
  const d=await p.evaluate(([t,l])=>{const {q,shot}=alpine.cinema.seek(t,l);return [t,q.s,q.phase,shot.particles,shot.vsVisible,shot.bounds]},[t,l])
  if(t>340&&t<end-1&&Number.isFinite(d[5][0]))assert(d[5][0]<1&&d[5][1]<1&&d[5][2]>-1&&d[5][3]>-1,JSON.stringify(d));test.push(d);await photo('t'+t)
 }
 await mosaic(files,'proof/'+mode+'-sheet.jpg',4,316,146)
 await p.tap('#finishMenu');await p.tap('#gates');await p.waitForFunction(()=>alpine.inspect().state.s>2)
 await p.touchscreen.tap(90,210);await p.waitForFunction(()=>alpine.inspect().state.tucked)
 await p.tap('#pause');await p.tap('#resume');await p.waitForFunction(()=>alpine.inspect().active)
 await photo('playing')
 assert.equal(errors.length,0)
 fs.writeFileSync('proof/'+mode+'-smoke.json',JSON.stringify({mode,end,test,errors,pauseResume:true,tuck:true},null,2))
}finally{await b.close()}
