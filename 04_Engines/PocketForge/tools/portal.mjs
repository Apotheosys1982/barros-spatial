import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {p,b}=await open('Editor',1280,720)
p.setDefaultTimeout(5500)
try{
 await p.waitForFunction(()=>document.querySelectorAll('#library img').length>10&&[...document.querySelectorAll('#library img')].every(i=>i.naturalWidth))
 await p.click('#new');await p.click('#add');await p.selectOption('#maps','0')
 await p.fill('#search','gate');await p.click('[data-asset=gate]')
 let r=await p.locator('#map').boundingBox()
 await p.mouse.click(r.x+r.width/2,r.y+r.height/2)
 const field=k=>p.locator('[data-key="'+k+'"]')
 async function input(k,v){await field(k).fill(v);await field(k).press('Tab')}
 await input('label','Hidden stair');await field('to').selectOption('meadow2');await input('arrive','[1,2]')
 await field('asset').selectOption('sign');await p.click('#undo')
 assert.equal(await p.evaluate(()=>editor.world.maps[0].objects[0].asset),'gate')
 await p.click('#redo');assert.equal(await p.evaluate(()=>editor.world.maps[0].objects[0].asset),'sign')
 await p.click('#play');await p.waitForFunction(()=>editor.game?.stats.frame>3)
 await p.click('.tools button:first-child');await p.locator('.journal button').filter({hasText:'Hidden stair'}).click()
 await p.waitForFunction(()=>editor.game.current.id==='meadow2')
 let player=await p.evaluate(()=>editor.game.state.player)
 assert.equal(player.x,1);assert.equal(player.z,2)
 fs.writeFileSync('evidence/connection.json',JSON.stringify({player,edited:await p.evaluate(()=>editor.world.maps[0].objects[0]),destination:'meadow2'}))
 console.log('Editor-authored connection, asset reference, history and landing verified')
}finally{await b.close()}
