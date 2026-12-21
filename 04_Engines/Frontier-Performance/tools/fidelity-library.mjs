import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir='artwork/FG-FIDELITY-004/';
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({offline:true});
 const report={};
 for(const [tag,path] of Object.entries({before:'../../10_Releases/FG-TreeSand-01/index.html',after:'dist/index.html'})){
   await p.goto(pathToFileURL(path).href+'?quickplay=1');
   await p.waitForFunction(()=>worldShell?.stats().calls);
   const {images,...metrics}=await p.evaluate(()=>{
     const scene=worldShell.motion.characterAttachment().parent;
     const seen=new Set(),images={},records=[];
     scene.traverse(obj=>{
       for(const m of [].concat(obj.material??[]))for(const [slot,t] of Object.entries(m)){
         if(!t?.isTexture||seen.has(t)||!t.image)continue;
         seen.add(t);
         const {width,height,data}=t.image;
         const name=(m.name||obj.name)+'-'+slot;
         records.push({name,width,height});
         if(m.normalMap&&data){
           const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
           const ctx=canvas.getContext('2d');
           ctx.putImageData(new ImageData(new Uint8ClampedArray(data),width,height),0,0);
           images[name]=canvas.toDataURL().split(',')[1];
         }
       }
     });
     return {records,images,baseBytes:records.reduce((sum,t)=>sum+t.width*t.height*4,0)};
   });
   report[tag]=metrics;console.log(tag,metrics.baseBytes);
   if(tag==='after')for(const [key,value] of Object.entries(images))fs.writeFileSync(dir+key+'.png',Buffer.from(value,'base64'));
 }
 fs.writeFileSync(dir+'library.json',JSON.stringify(report,null,2));
 assert(report.after.records.length>report.before.records.length);
}finally{await browser.close()}
