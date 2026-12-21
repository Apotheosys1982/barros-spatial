import {open} from './browser.mjs'
const {p,b}=await open('Lanternwood',1280,720)
await p.screenshot({path:'evidence/title.jpg'})
await p.locator('nav button').first().click()
await p.waitForTimeout(850)
await p.screenshot({path:'evidence/village.jpg'})
console.log(await p.evaluate(()=>game.stats))
await b.close()
