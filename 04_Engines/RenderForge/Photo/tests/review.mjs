import {chromium} from 'playwright-core'
import {pathToFileURL,fileURLToPath} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'}),result={checks:[],errors:[]}
try{
 const page=await b.newPage({offline:true})
 page.on('pageerror',e=>result.errors.push(e.message))
 await page.goto(pathToFileURL(process.cwd()+'/Review.html').href)
 for(const width of [1360,390]){
  await page.setViewportSize({width,height:845})
  await page.reload()
  await page.evaluate(async()=>Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()})))
  result.checks.push(await page.evaluate(async width=>{
   const shots=[]
   for(const a of document.querySelectorAll('#views button')){
    a.click()
    await Promise.all([document.getElementById('old').decode(),document.getElementById('now').decode()])
    shots.push([a.value,...['old','now'].map(k=>document.getElementById(k).naturalWidth)])
   }
   document.querySelector('#views button').click()
   const old=document.querySelector('#old'),slider=document.querySelector('input[type=range]')
   slider.value=70;slider.dispatchEvent(new Event('input'))
   const clip=getComputedStyle(old).clipPath
   slider.value=32;slider.dispatchEvent(new Event('input'))
   if(clip===getComputedStyle(old).clipPath||document.querySelectorAll('header').length!==1)throw Error('Divider or header')
   return {clip,width,total:document.body.scrollWidth,shots,images:document.images.length,hrefs:[...document.links].map(a=>a.href)}
  },width))
  await page.evaluate(async()=>{
   await document.fonts.ready
   await Promise.all([...document.images].map(i=>i.decode()))
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  })
  await page.screenshot({path:'proof/viewer-'+width+'.jpg',quality:92})
 }
 for(const r of result.checks){
  assert(r.total<=r.width)
  assert(r.shots.every(([,a,b])=>a===b&&a===1600))
  for(const url of r.hrefs)assert(fs.existsSync(fileURLToPath(url)),url)
 }
 assert(!result.errors.length)
}finally{await b.close();fs.writeFileSync('proof/viewer.json',JSON.stringify(result,null,2))}
