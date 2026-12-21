import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'}),clips=[],errors=[]
try{
 const page=await b.newPage({viewport:{width:960,height:720},offline:true})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await page.waitForFunction(()=>window.alpine)
 await page.click('#cinemaDemo')
 await page.evaluate(()=>alpine.cinema.play(false))
 for(const method of ['base','volume','triple','hold','pair']){
  await page.selectOption('#method',method)
  const log={method,frames:0,held:[],switches:[]}
  let prev=''
  const record=method!=='hold'&&method!=='pair'
  let ff,result
  if(record){
   ff=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-vcodec','libx264','-threads','2','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','../local/'+method+'.mp4'],{stdio:['pipe','ignore','inherit']})
   result=once(ff,'close')
  }
  try{
   for(const lens of ['hero','aerial','chase']){
    const sequence=[]
    if(record){
     for(let i=2804;i<2904;i+=2)sequence.push(i)
     for(let i=2904;i<2984;i++)sequence.push(i)
     for(let i=2984;i<3112;i+=2)sequence.push(i)
    }else sequence.push(2914,2920,2944,2972,2980)
    for(const tick of sequence){
     const {src,active,pose,engage,deg}=await page.evaluate(([t,lens])=>{
      const {shot,q}=alpine.cinema.seek(t,lens)
      return {src:document.querySelector('canvas').toDataURL('image/jpeg',.92).split(',')[1],active:shot.activePose,pose:shot.method,engage:q.grab,deg:q.rotation*180/Math.PI}
     },[tick,lens])
     assert.equal(pose,method)
     assert.equal(active,engage>.9999&&['triple','pair','hold'].includes(method)?method:'')
     if(active!==prev){log.switches.push({tick,lens,active,deg});prev=active}
     if(active)log.held.push(tick)
     log.frames++
     const frame=Buffer.from(src,'base64')
     if(tick===2944)writeFileSync('proof/'+method+'-'+lens+'.jpg',frame)
     if(record&&!ff.stdin.write(frame))await once(ff.stdin,'drain')
    }
   }
  }finally{if(ff){ff.stdin.end();assert.equal((await result)[0],0)}}
  console.log(method,log.frames,log.held.length)
  clips.push(log)
 }
 await page.click('#closeCut')
 await page.click('#gates')
 await page.waitForFunction(()=>alpine.inspect().state.ticks>20)
 assert.equal(await page.evaluate(()=>!!alpine.inspect().seen.activePose),false)
 writeFileSync('proof/compare.json',JSON.stringify({clips,errors},null,2))
 assert.deepEqual(errors,[])
}finally{await b.close()}
