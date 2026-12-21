import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:960,height:540}})
 p.on('console',m=>console.error(m.text().slice(0,600)));p.on('pageerror',e=>console.error(e))
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine!=null,null,{timeout:8000})
 if(!process.argv.includes('menu')){
 await p.click('#gates')
 await p.waitForTimeout(1200)
 if(process.argv.includes('turn')){await p.keyboard.down('ArrowLeft');await p.waitForTimeout(440)}
 console.error(await p.evaluate(()=>window.alpine.inspect()))
 }
 console.log((await p.screenshot({type:'jpeg',quality:80})).toString('base64'))
}finally{await browser.close()}
