import {test,mosaic} from './chrome.mjs'
const pairs=[]
for(const file of ['../MF-ALP-010/lab/ALPINE.html','lab/ALPINE.html']){
 process.env.APP=file
 const seq=await testFrames()
 pairs.push(seq)
}
async function testFrames(){
 const all=[]
 await test(async page=>{
  await page.click('#cinemaDemo')
  await page.evaluate(()=>alpine.cinema.play(false))
  for(const t of [2840,2875,2893,2944,3010,3051,3052,3053,3054,3065]){
   const src=await page.evaluate(t=>{
    const {q}=alpine.cinema.seek(t,'hero')
    if(t>=3051)alpine.renderInspection(q,{inspector:true,az:57})
    return document.querySelector('canvas').toDataURL('image/jpeg',.97).split(',')[1]
   },t)
   all.push(Buffer.from(src,'base64'))
  }
 },800,600)
 return all
}
const out=[]
for(let j=0;j<10;j+=5) for(const item of pairs) out.push(...item.slice(j,j+5))
await mosaic(out,'proof/landing.jpg',5,390,308)
