import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'}),out={}
try{
 for(const [mode,dir] of [['before','../MF-ALP-022'],['after','.']]){
 const entry=`
 import * as T from 'three'
 import {timberline} from '${dir}/lab/src/forest.js'
 import {renderedY,center} from '${dir}/lab/src/route.js'
 import {start} from '${dir}/lab/src/state.js'
 window.check=async()=>{
 const snow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{}}))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera()
 const hill=await timberline(scene,snow)
 const {position,course,depthIce}=snow.geometry.attributes
 const q=start('free',1,'Mountain','air','expert')
 let count=0,worst=0,reference,indexDrift=0
 for(const lip of [507,1557]){
  for(let t=0;t<181;t++){
   q.s=lip-21.25+.54*t;q.x=4*Math.sin(t*.035)
   hill.render(q,camera,false,t%2===0)
   const section=[]
   for(let r=0;r<=(snow.geometry.userData.lastRow??212);r++){
    const s=course.getY(r*113)
    if(s<lip+6||s>=lip+52)continue
    for(let i=34;i<79;i++){
     const j=r*113+i
     section.push(position.getX(j)+center(q.s,'air')+q.x,position.getY(j)+renderedY(q.s,'air'),q.s-position.getZ(j),depthIce.getX(j))
    }
   }
   if(!t)reference=section
   else if(reference.length!==section.length)indexDrift++
   else{
    for(let i=0;i<section.length;i++)worst=Math.max(worst,Math.abs(section[i]-reference[i]))
    count+=section.length/4
   }
  }
 }
 return {views:362,count,worst,indexDrift}
 }`
 const {outputFiles:[bundle]}=await build({stdin:{contents:entry,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.webp':'dataurl','.jpg':'dataurl'}})
 const p=await b.newPage()
 await p.addScriptTag({content:bundle.text})
 out[mode]=await p.evaluate(()=>check())
 await p.close()
 console.log(mode,out[mode])
 }
 assert(out.after.count>700000&&out.after.indexDrift===0&&out.after.worst<.0001)
 fs.writeFileSync('proof/ice.json',JSON.stringify(out,null,2))
}finally{await b.close()}
