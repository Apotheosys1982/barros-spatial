import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {writeFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const chrome=await chromium.launch({channel:'chrome'})
const errors=[],info={errors,mediaAborts:[],paths:[]}
try{
 for(const file of ['../Review.html',process.env.HOME+'/Desktop/ALPINE — Rider Review.html']){
 const p=await chrome.newPage({viewport:{width:1280,height:850},offline:true})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>{
  const detail={file:r.url().split('/').pop(),type:r.resourceType(),error:r.failure()?.errorText}
  if(detail.type==='media'&&detail.error==='net::ERR_ABORTED')info.mediaAborts.push(detail)
  else errors.push(detail)
 })
 await p.goto(pathToFileURL(resolve(file)).href)
 await p.waitForFunction(()=>document.querySelector('video').readyState>=1)
 const status=await p.evaluate(()=>({art:document.querySelectorAll('#grid img').length,parts:document.querySelectorAll('#parts img').length,video:document.querySelector('video').duration}))
 assert(status.art===4&&status.parts===9&&status.video>40)
 status.playback=[]
 for(let n=0;n<2;n++){
  await p.evaluate(async i=>{const v=document.querySelectorAll('video')[i];v.muted=true;await v.play();v.currentTime=v.duration*.67},n)
  await p.waitForFunction(i=>{const v=document.querySelectorAll('video')[i];return v.currentTime>v.duration*.67+.2&&v.readyState>=2&&!v.error&&v.videoWidth>0},n,{timeout:9000})
  status.playback.push(await p.evaluate(i=>{const v=document.querySelectorAll('video')[i];v.pause();return {elapsed:v.currentTime,width:v.videoWidth,height:v.videoHeight,duration:v.duration}},n))
 }
 const counts=[]
 for(const id of ['states','angles']){
 const btns=p.locator('#'+id+' button')
 counts.push(await btns.count())
 for(const btn of await btns.all()){
 await btn.click()
 await p.evaluate(()=>Promise.all(Array.from(document.images,el=>el.decode())))
 }
 }
 assert.deepEqual(counts,[11,4]);info.paths.push({file:file.split('/').pop(),status,counts})
 await p.close()
 }
 assert.deepEqual(errors,[])
}finally{writeFileSync('proof/review.json',JSON.stringify(info,null,2));await chrome.close()}
