import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {runner,start} from '../local/sim.mjs'
const b=await chromium.launch({channel:'chrome'}),log=[],errors=[]
const live=process.argv[2]==='live',url=live?'https://alpine-supernova.netlify.app/?hud=156':pathToFileURL(process.cwd()+'/web/index.html').href
const prefix='proof/'+(live?'live-':'')
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live,acceptDownloads:false})
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))})
const data=runner({...start('gates',2,'Mountain','crown','expert'),s:210,v:9,ticks:6,gate:3,athlete:'female'}).serialize()
await p.addInitScript(checkpoint=>localStorage.setItem('barros.supernova.MF-ALP-014', JSON.stringify({crownEdition:true,chosen:'crown',checkpoint,options:{paceMode:'expert'}})),data)
await p.goto(url,{timeout:110000})
await p.waitForFunction(()=>window.alpine,null,{timeout:110000})
const tap=id=>p.tap('#'+id)
await tap('confirm')
await p.evaluate(()=>{document.querySelector('#resume').click();window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))})
await p.waitForFunction(()=>document.querySelector('#popCue').classList.contains('perfect'),null,{timeout:4000})
await p.keyboard.up('Space')
const pop=await p.locator('#popCue').boundingBox()
assert(pop.y<42&&Math.abs(pop.x+pop.width/2-422)<1)
await p.screenshot({path:prefix+'perfect.jpg',quality:94})
await tap('cameraButton')
const tick=()=>p.evaluate(()=>alpine.inspect().state.ticks)
const then=await tick()
await p.screenshot({path:prefix+'angles.jpg',quality:94})
for(const [width,height] of [[844,390],[667,320],[390,844],[1280,720],[844,390]]){
 await p.setViewportSize({width,height})
 assert(await p.evaluate(()=>[...document.querySelectorAll('#cameraPanel button')].every(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>=44&&r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})))
}
assert.equal(then,await tick())
const angles=await p.locator('#cameraOptions button').evaluateAll(items=>items.map(e=>e.value));assert.equal(angles.length,12)
const pick=async id=>{
 await p.tap('#cameraOptions button[value="'+id+'"]')
 await p.waitForFunction(()=>!document.getElementById('cameraPanel').open)
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 assert.equal(await p.inputValue('#lensLive'),id)
}
for(const [i,a] of angles.entries()){
 if(i)await tap('cameraButton')
 await pick(a)
 if(['overhead','profile','chase'].includes(a))await p.screenshot({path:prefix+a+'.jpg',quality:90})
 assert(await p.evaluate(()=>alpine.inspect().active&&!alpine.inspect().state.tucked))
}
await tap('pause')
for(const mode of ['versus','free','freestyle','reversal']){
 await tap(mode)
 await tap('cameraButton');await pick('aerial')
 const r=await p.evaluate(()=>{const {demo,state:q}=alpine.inspect();return [demo,q.mode,q.versus,document.querySelector('#cameraName').innerText]})
 assert.equal(r[0],mode==='reversal');assert.equal(r[3],'Aerial')
 log.push([mode,...r])
 await tap('pause')
}
for(const id of ['cinemaDemo','duelFilm']){
 await tap(id)
 await p.evaluate(()=>alpine.cinema.play(false))
 for(const a of angles)await p.selectOption('#lens',a)
 await tap('closeCut')
}
assert.deepEqual(errors,[])
console.log(angles,log,pop)
fs.writeFileSync(prefix+'hud.json',JSON.stringify({angles,log,pop,errors},null,2))
}finally{await b.close()}
