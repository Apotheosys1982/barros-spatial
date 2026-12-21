import {offline} from './browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await offline(async(page,build)=>{
 const result=await page.evaluate(()=>{
  const {cam,s,gl,pose,draw,clear}=rf,g=gl.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight
  const flight=(id,next,n=36)=>{
   let prev,delta,rows=[],steps=[]
   for(let i=0;i<n;i++){
    let t=i/(n-1)
    pose(id);next(t);cam.updateProjectionMatrix()
    const sensor=id==='bath'?s.paneStats:s.facadeStats,old=sensor.frames
    draw()
    const a=new Uint8Array(w*h*4)
    g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,a)
    const d=new Float32Array(w*h)
    let diff=0,jerk=0,spikes=0
    for(let k=0;prev&&k<a.length;k+=4){
     const v=.2126*(a[k]-prev[k])+.7152*(a[k+1]-prev[k+1])+.0722*(a[k+2]-prev[k+2])
     d[k>>2]=v;diff+=Math.abs(v)
     if(delta){const j=Math.abs(v-delta[k>>2]);jerk+=j;if(j>20)spikes++}
    }
    rows.push({t,eye:cam.position.toArray(),delta:diff/(w*h),jerk:jerk/(w*h),spikes:spikes/(w*h),live:sensor.frames>old,clear:clear(cam.position.x,cam.position.z)})
    if(prev)delta=d
    prev=a
   }
   return {maxDelta:Math.max(...rows.map(r=>r.delta)),maxSecondDifference:Math.max(...rows.map(r=>r.jerk)),live:rows.filter(r=>r.live).length,rows}
  }
  const a={}
  for(const id of ['listing','lawn','glass','street','garden','detail','kitchen','bath','bedroom'])a[id]=flight(id,t=>cam.position.x+=.07*t)
  a.pane=flight('bath',t=>{cam.position.set(1.677,1.48,1.05-2.51*t);cam.lookAt(3.30,1.50,-2.1);cam.fov=54},90)
  return {runs:a,error:g.getError(),stats:s.paneStats}
 })
 fs.writeFileSync('proof/edge.json',JSON.stringify({build,...result},null,2))
 assert.equal(result.error,0)
 console.log(result.stats,result.runs.pane.live,result.runs.pane.rows.filter(v=>!v.clear).length)
},'Arroyo.html',640)
