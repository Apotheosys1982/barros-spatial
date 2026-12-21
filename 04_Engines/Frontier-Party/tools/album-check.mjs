import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true,viewport:{width:840,height:740}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('file://'+resolve('comparison.html'))
 const pairs=await p.evaluate(async()=>{
  const results=[]
  for(let i=0;i<frames.length;i++){
   show(i);cut(i%2?50:45)
   const a=q('#base'),b=q('#revised')
   await Promise.all([a.decode(),b.decode()])
   const w=a.naturalWidth,h=a.naturalHeight
   if(b.naturalWidth!==w||b.naturalHeight!==h)throw Error(frames[i][0])
   const c=document.createElement('canvas');c.width=w;c.height=h
   const ctx=c.getContext('2d',{willReadFrequently:true})
   const pixels=img=>{ctx.drawImage(img,0,0);return ctx.getImageData(0,0,w,h).data}
   const left=pixels(a),right=pixels(b)
   let d=0,big=0
   for(let j=0;j<left.length;j+=4){
    let t=0
    for(let k=0;k<3;k++)t+=Math.abs(left[j+k]-right[j+k])
    d+=t;if(t>105)big++
   }
   results.push({name:frames[i][0],w,h,meanAbs8:d/(w*h*3),changedAbove35:big/(w*h)})
  }
  return results
 })
 assert.equal(errors.length,0)
 await p.evaluate(()=>{show(0);cut(50)})
 await p.screenshot({path:'evidence/album.jpg',quality:92,fullPage:true})
 await p.setViewportSize({width:1216,height:600})
 await p.evaluate(()=>{
   document.querySelector('style').remove()
   document.body.style='background:#152331;color:white;font:14px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:8px'
   document.body.innerHTML=frames.map(([label,a,b])=>'<section>'+label+'<br><img width="296" src="'+a+'"><img width="296" src="'+b+'"></section>').join('')
 })
 await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await p.screenshot({path:'evidence/pairs.jpg',quality:90,fullPage:true})
 fs.writeFileSync('evidence/gallery.json',JSON.stringify({pairs,errors,offline:true},null,2))
 console.log(pairs.map(a=>[a.name,a.meanAbs8.toFixed(2)]))
}finally{await b.close()}
