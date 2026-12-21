import {chromium} from 'playwright-core'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
const url='https://afterlight-piscine-des-ormes.openai.chatgpt.site/'
const response=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
console.log(response.status(),p.url())
await p.waitForTimeout(31000)
console.log((await p.locator('body').innerText()).slice(0,480))
await p.screenshot({path:'evidence/reference.jpg'})
await p.mouse.click(640,520)
await p.waitForTimeout(2000)
console.log((await p.locator('body').innerText()).slice(0,420));await p.keyboard.down('w');await p.waitForTimeout(900);await p.keyboard.up('w')
await p.screenshot({path:'evidence/refA.jpg'})
await p.keyboard.press('g');await p.waitForTimeout(800)
await p.screenshot({path:'evidence/refB.jpg'})
}finally{await b.close()}
