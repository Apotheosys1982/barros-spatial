import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
 const page=await b.newPage({viewport:{width:960,height:720},offline:true})
 page.on('pageerror',e=>console.log('err',e.message.slice(0,300)))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
 await page.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await page.waitForFunction(()=>window.alpine,null,{timeout:8000}).catch(()=>{})
 console.log(await page.locator('body').innerText().then(x=>x.slice(0,500)))
 await page.click('#cinemaDemo',{timeout:2000})
 await page.click('#apex',{timeout:2000})
 await page.selectOption('#method','triple',{timeout:2000})
 console.log(await page.evaluate(()=>[alpine.cinema.state.ticks,document.getElementById('move').textContent]))
}finally{await b.close()}
