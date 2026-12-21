import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.cwd()+'/Review.html').href)
for(let width of [1360,390]){
 await p.setViewportSize({width,height:840})
 const test=await p.evaluate(async()=>{
 const n=document.querySelector('select').length
 for(let i=0;i<n;i++){
 document.querySelector('#next').click();await Promise.all([...document.querySelectorAll('.pair img')].map(e=>e.decode()))
 }
 for(const img of document.images){img.loading='eager';await img.decode()}
 return [innerWidth,document.documentElement.scrollWidth,n,document.images.length]
 })
 console.log(test)
 assert(test[0]===test[1]&&test[2]===35)
 if(width===1360)await p.screenshot({path:'evidence/review8.jpg'})
}
assert(!errors.length)
}finally{await b.close()}
