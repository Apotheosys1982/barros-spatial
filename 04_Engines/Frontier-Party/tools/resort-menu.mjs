import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:800}})
 p.setDefaultTimeout(8000)
 p.on('pageerror',console.error)
 await p.goto(pathToFileURL(resolve('dist/index.html')).href)
 await p.click('#start-game')
 await p.keyboard.press('m')
 await p.click('#roof-trip')
 await p.waitForTimeout(500)
 const read=()=>p.evaluate(()=>worldShell.motion.snapshot())
 assert.equal((await read()).mode,'first')
 await p.keyboard.down('w')
 await p.waitForFunction(()=>!document.querySelector('#nearby-interaction').hidden&&document.querySelector('#nearby-interaction').textContent.includes('tube slide'))
 await p.keyboard.up('w')
 await p.keyboard.press('e')
 await p.waitForFunction(()=>worldShell.motion.snapshot().stunt?.phase==='EnclosedTraversal')
 await p.keyboard.press('r');await p.waitForTimeout(350)
 const s=await read()
 console.log('Reset',s.avatar,s.player.position,s.stunt,s.audio.flumeNodes)
 assert(!s.stunt&&!s.audio.flumeNodes&&s.player.position[1]<2)
 await p.keyboard.press('m')
 await p.click('[data-pause-tab="sound"]')
 await p.locator('#mix-Player').evaluate(e=>{e.value=.42;e.dispatchEvent(new Event('input'))})
 console.log('Player bus',(await read()).audio.mix.Player)
 assert.equal((await read()).audio.mix.Player,.42)
}finally{await browser.close()}
