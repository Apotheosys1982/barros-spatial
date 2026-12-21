import {frames} from '../src/motion.js'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {save} from './browser.mjs'
import fs from 'node:fs'
const js=(await build({stdin:{contents:"import {sheets} from './tools/action-frames.js';import {cell} from './src/motion.js';window.sheet=sheets();window.cell=cell",resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage()
try{
 await p.addScriptTag({content:js})
 const result=await p.evaluate(frames=>{
 const g=sheet.getContext('2d'),clipped=[],blank=[]
 let count=0
 for(let a=0;a<frames.length;a++)for(let d=0;d<8;d++)for(let f=0;f<frames[a];f++){
  const [x,y]=cell(a,d,f),pixels=g.getImageData(x,y,112,96).data
  let edge=false,n=0
  for(let i=0;i<112*96;i++)if(pixels[i*4+3]){
    n++
    if(i<112||i>=112*95||i%112===0||i%112===111)edge=true
  }
  if(!n)blank.push([a,d,f])
  if(edge)clipped.push([a,d,f])
  count++
 }
 function inspect(dirs,clips,frames,scale=2){
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=frames.length*112*scale;c.height=dirs.length*clips.length*96*scale;ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false
  let row=0
  for(const a of clips)for(const d of dirs){
   frames.forEach((f,i)=>{
    ctx.fillStyle=(row+i)%2?'#1b4746':'#163937';ctx.fillRect(i*112,row*96,112,96)
    ctx.drawImage(sheet,...cell(a,d,f),112,96,i*112,row*96,112,96)
   })
   row++
  }
  return c.toDataURL()
 }
 return {png:sheet.toDataURL(),hero:inspect([2],[0,5,6,7,1],[1,4,6,7,8,10,13]),kit:inspect([2],[2,3,4],[0,3,5,6,7,9]),alternate:inspect([0,1,2,3,4,5,6,7],[0],[2,3,4,5,6,7,8,9],1),other:inspect([0,3,4,6],[1,2,3,4],[3,5,6,7],1),info:{count,blank,clipped}}
 },frames)
 save('art/pip-actions.png',result.png)
 for(let f of ['hero','kit','alternate','other'])save('evidence/'+f+'.png',result[f])
 fs.writeFileSync('evidence/frames.json',JSON.stringify(result.info))
 console.log(result.info.count,result.info.blank.length,result.info.clipped.length,result.info.clipped.slice(0,6))
}finally{await b.close()}
