import {chromium} from 'playwright-core'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const i of ['1','2']){
 const page=await browser.newPage({acceptDownloads:true})
 try{
 const url='https://quaternius.itch.io/universal-animation-library'+(i==='1'?'':'-2')
 await page.goto(url,{waitUntil:'domcontentloaded'})
 await page.locator('.buy_btn').first().click({timeout:10000})
 await page.getByText(/No thanks, just take me to the downloads/i).first().click({timeout:12000})
 await page.waitForSelector('a.download_btn',{timeout:15000})
 const btn=page.locator('.upload').filter({hasText:'[Standard].zip'}).locator('a.download_btn')
 console.log('available standard',await btn.count())
 if(await btn.count()===1){
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:45000}),btn.click()])
 console.log(i,download.suggestedFilename())
 await download.saveAs('local/Q'+i+'.zip')
 }
 }catch(e){console.log(i,e.message.split('\n')[0],(await page.locator('body').innerText()).slice(-580))}
 await page.close()
 }
}finally{await browser.close()}
