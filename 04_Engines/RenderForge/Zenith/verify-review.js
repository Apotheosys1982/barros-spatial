import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/Review.html').href)
 for(const width of [1360,390]){
  await p.setViewportSize({width,height:850})
  for(const btn of await p.locator('button').all()){
   await btn.click()
   await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  }
  const result=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelectorAll('#assets button').length])
  console.log(result)
  assert(result[0]===result[1]&&result[2]===10)
 }
 assert(!errors.length)
}finally{await b.close()}
