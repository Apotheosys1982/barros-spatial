import {offline} from '../tests/browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync(f))
const route=read('tests/mirror-path.json')
const target=process.argv[2]||'Solstice.html',prior=target.includes('Continuity'),name=prior?'Continuity':'Solstice'
await offline(async(p,build)=>{
 const out=await p.evaluate(route=>{
 const {gl,cam,s,scene}=rf,ctx=gl.getContext(),frames=[],pictures={},snap={}
 const width=ctx.drawingBufferWidth,height=ctx.drawingBufferHeight
 const pixels=(n=48,m=n)=>{const buf=new Uint8Array(n*m*4);ctx.readPixels((width-n)>>1,(height-m)>>1,n,m,ctx.RGBA,ctx.UNSIGNED_BYTE,buf);return buf}
 const mae=(a,b)=>{let sum=0;for(let i=0;i<a.length;i++)if((i&3)!==3)sum+=Math.abs(a[i]-b[i]);return sum*4/(a.length*3)}
 const mean=a=>{let sum=0;for(let i=0;i<a.length;i+=4)sum+=a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722;return sum*4/a.length}
 const layout=(pt,d,f)=>{cam.position.fromArray(pt);cam.lookAt(...d);cam.fov=f;cam.updateProjectionMatrix()}
 const save=k=>pictures[k]=gl.domElement.toDataURL().split(',')[1]
 const panes=[]
 scene.traverse(o=>{if(o.isMesh&&o.material.name==='glass')panes.push(o)})
 const start=performance.now()
 function record(k,pose,what){
 pose();rf.draw();rf.draw()
 const before=pixels(width,height);save(k)
 const stats={luma:mean(before),clear:rf.clear(cam.position.x,cam.position.z),mirror:{...s.mirrorStats}}
 if(what==='glass')for(const pane of panes)pane.visible=false
 else if(what==='planar')s.planar=false
 else s.gi=0
 rf.draw()
 const after=pixels(width,height)
 stats.disabledLuma=mean(after);stats.delta=mae(before,after)
 if(what==='planar')save(k+'-probe')
 s.planar=true;s.gi=1
 for(const pane of panes)pane.visible=true
 snap[k]={...stats,isolated:what}
 }
 record('mirror',()=>layout([1.39,1.46,-1.28],[1.887,1.587,-2.576],65),'planar')
 record('bath',()=>rf.pose('bath'),'gi')
 record('shower',()=>layout([2.63,1.44,-1.24],[3.48,1.24,-2.15],69),'glass')
 record('lounge',()=>rf.pose('living'),'gi')
 record('pane',()=>layout([-2.9,1.46,4.28],[-2.13,1.2,1.18],56),'glass')
 // Fully synchronized draw samples include all CPU, GPU and readback work.
 rf.pose('bath')
 const costs={enabled:[],disabled:[]}
 for(let i=0;i<12;i++){
 s.planar=i%2===0
 const t=performance.now()
 rf.draw();pixels(1)
 if(i>=2)costs[s.planar?'enabled':'disabled'].push(performance.now()-t)
 }
 s.planar=true
 let prev=null,priorActive=false
 for(let i=0;i<=route.steps;i++){
 layout([route.x,route.y,route.lowZ+(route.highZ-route.lowZ)*i/route.steps],route.target,route.fov)
 const n=s.mirrorFrames||0
 rf.draw()
 const current=pixels(),active=(s.mirrorFrames||0)>n
 frames.push({i,active,clear:rf.clear(cam.position.x,cam.position.z),switch:i>0&&priorActive!==active,mae:prev?mae(current,prev):0})
 prev=current;priorActive=active
 }
 return {width,height,frames,pictures,snap,costs,seconds:(performance.now()-start)/1000,panes:panes.map(o=>({name:o.userData.assembly,side:o.material.side})),stats:s.probeStats,glError:ctx.getError(),lost:ctx.isContextLost(),size:s.mirrorStats?.size||rf.spec.mirror.resolution}
 },route)
 const {pictures,...report}=out
 for(let [key,value] of Object.entries(pictures))fs.writeFileSync('optics/'+name+'-'+key+'.png',Buffer.from(value,'base64'))
 const median=a=>a.toSorted((a,b)=>a-b)[Math.floor(a.length/2)]
 report.transferMax=Math.max(...out.frames.map(v=>v.mae))
 report.transfer=out.frames.find(v=>v.switch)
 report.targetEstimateBytes=out.size**2*(8+4)*3
 report.medianMs=Object.fromEntries(Object.entries(out.costs).map(([k,v])=>[k,median(v)]))
 report.limits='Estimated RGBA16F + depth32 target with 2x MSAA plus resolve, excluding alignment and driver decisions. Costs are synchronized end-to-end draws with one-pixel readback at an unchanged pose. Five pairs after warmup cannot establish sustained speed or isolate GPU time. Luma and MAE are display-referred code values.'
 fs.writeFileSync('optics/'+name+'.json',JSON.stringify({...build,...report},null,2))
 console.log(build,report.medianMs,report.transferMax,report.transfer,report.snap)
 assert(report.glError===0&&!report.lost)
 assert(report.width===640&&report.height===360)
 assert(report.transfer&&report.transferMax<route.maximumAverageStepMAE&&report.transfer.mae<route.maximumHandoffMAE)
 assert(out.frames.every(f=>f.clear))
 for(let [k,v] of Object.entries(out.snap))assert(v.delta>0,k+' control showed no difference')
},target,640)
