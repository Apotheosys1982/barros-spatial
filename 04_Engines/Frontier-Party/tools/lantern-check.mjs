import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const app=process.env.HOME+'/Desktop/Lanternwood.app'
execFileSync('codesign',['--verify','--strict',app])
const file=execFileSync('plutil',['-extract','LanternwoodPath','raw',app+'/Contents/Info.plist'],{encoding:'utf8'}).trim()
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true,viewport:{width:1120,height:690}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(file).href)
 await p.locator('nav button').first().waitFor()
 const title=await p.title(),menu=await p.locator('nav button').allTextContents()
 await p.locator('nav button').first().click()
 await p.waitForTimeout(1000)
 const map=await p.evaluate(()=>game.state.map)
 assert(title.includes('Lanternwood')&&map)
 assert.deepEqual(errors,[])
 await p.screenshot({path:'evidence/lanternwood.jpg',quality:86})
 console.log(JSON.stringify({app,file,title,menu,map,offline:true,errors},null,2))
}finally{await b.close()}
