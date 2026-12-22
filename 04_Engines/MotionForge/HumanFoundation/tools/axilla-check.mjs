import {open} from './open.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const base='e3258643b8f1d21f75c52e872a17c343590c16c8'
const dir='proof/axilla/',file=join(fs.mkdtempSync(join(tmpdir(),'axilla-')),'old.html')
fs.writeFileSync(file,execFileSync('git',['show',base+':04_Engines/MotionForge/HumanFoundation/HumanFoundationLab.html']))
const audit={base,at:new Date(),units:'mm. Structural screen depth from lowest opaque silhouette pixel at x = ±210 mm on the 90 degree side raise. World y up. Centerline arm height minus local silhouette floor.',runs:[]}
let first
for(const prior of [true,false])await open(async p=>{
 const data=await p.evaluate(async ({prior,first})=>{
  const {poses,ink,evaluate,canvas}=foundation
  const w=560,h=408,tmp=canvas(w,h),g=tmp.getContext('2d')
  const c=canvas(w*2,4*(h+14)+98),o=c.getContext('2d')
  if(prior){
   o.fillStyle='white';o.fillRect(0,0,c.width,c.height)
   o.fillStyle='#1b1d22';o.font='600 25px Arial'
   o.fillText('Previous surface',18,44);o.fillText('Revised surface',w+18,44)
   o.fillStyle='#58585d';o.font='18px Arial'
   o.fillText('MotionForge    /    Matched arm elevation',18,75)
  }else{
   const pic=new Image();pic.src=first;await pic.decode();o.drawImage(pic,0,0)
  }
  const measurements=[],projections=[]
  for(const [i,[a,yaw]] of [[45,0],[90,0],[128,0],[174,32]].entries()){
   const f=evaluate({...poses[0],arms:Array(2).fill([0,a,3]),clav:Math.max(0,(a-100)/74)})
   const v={ctr:f.nodes.Thorax.p.clone(),span:.52,tilt:0,yaw};v.ctr.y+=.085
   const xy=ink.draw(g,f,1,v,w,h)
   projections.push(xy)
   o.drawImage(tmp,prior?0:w,96+(h+14)*i)
   o.font='bold 19px Arial';o.fillStyle='#35393b';o.fillText(a+'°',(prior?0:w)+20,96+(h+14)*i+h-12)
   if(a===90){
    const map=ink.draw(g,f,0,v,w,h)
    const d=g.getImageData(0,0,w,h).data
    for(const side of ['Left','Right']){
     const x=Math.round(w/2+(side==='Left'?1:-1)*.21*h/v.span)
     let y=h-1
     while(y>0&&d[(x+y*w)*4]>128)y--
     measurements.push({side,y,pixelsPerMetre:h/v.span,depth:(y-map[side+'Shoulder'][1])*v.span*1000/h})
    }
   }
  }
  return {image:c.toDataURL(),measurements,projections,triangles:ink.skin.triangles,islands:ink.skin.islands}
 },{prior,first})
 if(prior)first=data.image
 else fs.writeFileSync(dir+'Comparison.png',Buffer.from(data.image.split(',')[1],'base64'))
 delete data.image;audit.runs.push(data)
 assert.equal(data.islands,1)
},false,prior?file:'HumanFoundationLab.html')
fs.unlinkSync(file)
const [a,b]=audit.runs
assert.deepEqual(a.projections,b.projections)
for(const r of audit.runs){delete r.projections;console.log(r.measurements)}
audit.matchedProjectionPairs=4
for(const [i,q] of b.measurements.entries())assert(q.depth<a.measurements[i].depth-25&&q.depth>35)
fs.writeFileSync(dir+'comparison.json',JSON.stringify(audit,null,2))
