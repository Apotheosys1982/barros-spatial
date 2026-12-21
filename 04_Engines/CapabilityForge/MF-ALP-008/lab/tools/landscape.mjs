// Isolated forest geometry comparison in scratch bundles. The staged HTML is never edited.
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {replay} from '../src/ghost.js'
import {start,tick} from '../src/state.js'
import {courses} from '../src/route.js'
import assert from 'node:assert/strict'
const perf=[],errors=[],lap=replay(JSON.parse(read('src/showcase.json')).lap)
const b=await chromium.launch({channel:'chrome'})
try{
 for(const test of ['tiered','dense']){
  const scratch='../local/'+test+'.html'
  const {outputFiles:[js]}=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,loader:{'.mp3':'dataurl','.glsl':'text','.webp':'dataurl','.jpg':'dataurl','.glb':'binary'},plugins:[{name:'compare',setup(env){
    env.onLoad({filter:/\/(view|forest)\.js$/},args=>{
     let s=read(args.path,'utf8')
     if(args.path.endsWith('view.js'))s=s.replace('calls:rf.gl.info.render.calls','submitted:rf.gl.info.render.triangles,calls:rf.gl.info.render.calls')
     if(test==='dense')s=s.replace('rows=near?18:10,arms=near?11:7','rows=18,arms=11')
     return {contents:s}
    })
  }}]})
  write(scratch,read('src/index.html','utf8').replace('__BOARD__','data:image/jpeg;base64,'+read('references/supernova.jpg').toString('base64')).replace('__GAME__',()=>js.text.replaceAll('</script','<\\/script')))
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(process.cwd()+'/'+scratch).href)
  await p.waitForFunction(()=>window.alpine)
  for(const t of [505,1140,1650,2300,2710,2944,3110,3620,3880]){
   const q=lap.at(t)
   const {src,shot}=await p.evaluate(q=>{
    const shot=alpine.sample(q)
    return {src:document.querySelector('canvas').toDataURL('image/jpeg',.91),shot}
   },q)
   const {submitted,calls,station,bounds}=shot
   perf.push({test,t,s:q.s,submitted,calls,station,bounds})
   if([1140,2710,3880].includes(t))write('proof/'+test+t+'.jpg',Buffer.from(src.split(',')[1],'base64'))
  }
  await p.close()
 }
 const pairs=perf.slice(0,9).map((a,i)=>{
  const other=perf[i+9]
  assert(a.submitted<=other.submitted&&a.station===other.station)
  assert.deepEqual(a.bounds,other.bounds)
  return {tick:a.t,reduction:1-a.submitted/other.submitted}
 })
 assert.deepEqual(errors,[])
 write('proof/forest.json',JSON.stringify({perf,pairs,errors},null,2))
 console.log('geometry comparison',pairs)
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 for(const course in courses){
  const q=start('free',1,'Mountain',course)
  while(q.s<124)tick(q,{tuck:true})
  const src=await p.evaluate(q=>{alpine.sample(q);return document.querySelector('canvas').toDataURL('image/jpeg',.94)},q)
  write('proof/trail-'+course+'.jpg',Buffer.from(src.split(',')[1],'base64'))
 }
}finally{await b.close()}
