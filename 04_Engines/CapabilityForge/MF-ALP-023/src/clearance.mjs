import fs from 'node:fs'
import {build} from 'esbuild'
import {Vector3,PerspectiveCamera,Euler,Quaternion} from 'three'
const baseline=process.argv.includes('old'),dir=baseline?'../MF-ALP-016':'.'
const file=baseline?'before':'after'
await build({stdin:{contents:['route','ghost','lenses','showcase'].map(n=>"export * from '"+dir+"/lab/src/"+n+".js'").join('\n'),resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'local/'+file+'.mjs'})
const {expert,replay,frame,directed,bearing,pitch,bankRise,bankGain,snowY:referenceY,renderedY:snowY=referenceY,center,shelf,blend,ramp,courses}=await import('../local/'+file+'.mjs')
const cam=new PerspectiveCamera(49,1,.05,350)
function test(q,aspect,opt){
 const back=opt.back,a=back?0:q.camera+(q.course==='ridge'?.34*(bearing(q.s+12,q.course)-bearing(q.s,q.course)):0)
 cam.aspect=aspect
 frame(cam,q,opt,a,(aspect<.75?5.81:4.63)+q.height*.157,back?0:blend(353,412,q.s)*(1-blend(459,493,q.s)),-pitch(q.s,q.course)-.236,back,q.rampId>=0&&q.height>0,ramp(q.s,q.course))
 const v=cam.position.clone().applyEuler(new Euler(pitch(q.s,q.course),-bearing(q.s,q.course),0,'YXZ'))
 const s=q.s-v.z
 const x=q.x+center(q.s,q.course)+v.x-center(s,q.course)
 return v.y+snowY(q.s,q.course)+bankRise(q.x,bankGain(q.s))-snowY(s,q.course)-shelf(x,s)-bankRise(x,bankGain(s))
}
let report={}
for(const course in courses){
 const run=replay(expert(course,'female').lap)
 const data=report[course]={ticks:run.ticks,landings:run.events.filter(e=>e.name==='LandingCompleted'&&e.lip>=0).map(e=>e.tick),views:{}}
 run.at(0)
 for(let tick=1;tick<=run.ticks;tick++){
  const q=run.at(tick),o=directed(q,false)
  for(const [name,aspect] of [['landscape',844/390],['portrait',390/844]]){
   const check=data.views[name]??={min:1e5,below:0,landings:[]}
   const height=test(q,aspect,o)
   if(height<0)check.below++
   const result={min:+height.toFixed(5),tick,t:tick/120,lip:q.rampId,lens:o.lens}
   if(height<check.min)Object.assign(check,result)
   if(q.rampId>=0&&Math.abs(tick-data.landings[q.rampId])<=72&&height<(check.landings[q.rampId]?.min??1e5))check.landings[q.rampId]=result
  }
 }
 for(const [key,v] of Object.entries(data.views))console.log(course,key,v.min,v.tick,v.t,v.lens,v.below,v.landings.filter(l=>l.min<.4).map(l=>l.lip))
}
fs.writeFileSync('proof/'+file+'.json',JSON.stringify(report,null,2))
