import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {createRequire} from 'node:module'
import fs from 'node:fs'
export const sharp=createRequire(import.meta.url)('./sharp.cjs')
export async function test(fn,width=960,height=720){
 const browser=await chromium.launch({channel:'chrome'}),errors=[]
 try{
  const page=await browser.newPage({viewport:{width,height},offline:true})
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,500))}})
  await page.goto(pathToFileURL(process.cwd()+'/'+(process.env.APP||'lab/ALPINE.html')).href)
  await page.waitForFunction(()=>window.alpine,null,{timeout:16000})
  console.log('load',await page.evaluate(()=>window.loadMs))
  await fn(page)
  if(errors.length)throw Error(JSON.stringify(errors.slice(0,2)))
 }finally{await browser.close()}
}
export async function mosaic(list,file,cols,w,h){
 const items=await Promise.all(list.map(async(a,j)=>({input:await sharp(a).resize(w,h,{fit:'cover'}).jpeg({quality:91}).toBuffer(),left:(j%cols)*w,top:Math.floor(j/cols)*h})))
 await sharp({create:{width:cols*w,height:Math.ceil(items.length/cols)*h,channels:3,background:'#123'}}).composite(items).jpeg({quality:90}).toFile(file)
}
