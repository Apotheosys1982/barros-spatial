import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1280,height:850}})
 p.on('console',m=>console.error(m.text().slice(0,600)));p.on('pageerror',e=>console.error(e))
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine!=null,null,{timeout:8000})
 if(process.argv[2]==='inspect'){
 await p.click('#inspect')
 await p.locator('#az').evaluate((e,a)=>{e.value=a;e.dispatchEvent(new Event('input'))},process.argv[3]||-36)
 if(process.argv[4])await p.click('#deck')
}else if(!process.argv.includes('menu')){
 await p.click('#gates')
 await p.waitForTimeout(1200)
 if(process.argv.includes('turn')){await p.keyboard.down(process.argv[3]||'ArrowLeft');await p.waitForTimeout(Number(process.argv[4])||440)}
 console.error((await p.evaluate(()=>window.alpine.inspect())).seen)
 }
 console.log((await p.screenshot({type:'jpeg',quality:93})).toString('base64'))
}finally{await browser.close()}
