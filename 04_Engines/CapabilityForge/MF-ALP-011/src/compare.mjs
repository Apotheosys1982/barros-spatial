import {test,sharp} from './chrome.mjs'
import {names} from '../lab/src/flow.js'
import fs from 'node:fs'
const result=[]
for(const [i,build] of ['../MF-ALP-010/lab/ALPINE.html','lab/ALPINE.html'].entries()){
 process.env.APP=build
 const samples={}
 await test(async page=>{
  await page.click('#inspect')
  for(const k of Object.keys(names)){
   for(const az of [0,63,-54]){
    const data=await page.evaluate(({k,az})=>{
     const q=alpine.inspect().state
     const r=alpine.renderInspection(q,{poseID:k,inspector:true,az})
     if(r.activePose!==k)throw Error('view rejected')
     return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]
    },{k,az})
    samples[k+az]=Buffer.from(data,'base64')
   }
  }
 },640,580)
 result.push(samples)
}
const text=(s,w,h,sz=21,col='white')=>Buffer.from(`<svg width="${w}" height="${h}"><text x="18" y="${Math.floor(h/2+sz/3)}" fill="${col}" font-family="Helvetica" font-size="${sz}" font-weight="bold">${s}</text></svg>`)
for(const az of [0,63,-54]){
 const items=[],w=396,h=380
 const ids=['P01','G01','G02','P02','P03','P04','P05','P06','P07','P08','P09','P10','I01']
 const add=(input,left,top)=>items.push({input,left,top})
 for(const [n,k] of ids.entries()){
  let x=(n%4)*w,y=Math.floor(n/4)*(h*2+48)
  add(text(k+'   /   '+names[k],w,48),x,y)
  for(let i=0;i<=1;i++){
   const pos=y+48+i*h
   add(await sharp(result[i][k+az]).resize(w-2,h-2).jpeg({quality:94}).toBuffer(),x,pos)
   add(text(i?'11':'10',74,58,23,'#12375e'),x,pos)
  }
 }
 add(text('10    Previous atlas',740,76,31,'#c6d6ec'),w+38,(h*2+48)*3+294)
 add(text('11    Identity Lock',740,76,31,'#ff913d'),w+38,(h*2+48)*3+380)
 await sharp({create:{width:w*4,height:(h*2+48)*4,channels:3,background:'#0b1f35'}}).composite(items).jpeg({quality:93}).toFile('proof/Compare'+az+'.jpg')
}
