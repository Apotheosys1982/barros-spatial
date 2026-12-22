import {open} from './open.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const folder='proof/integrity/',report={}
await open(async(p,errors,version)=>{
 report.browser=version
 for(const name of ['Turnaround','Regions','Postures','C03','Contacts']){
  const r=await p.evaluate(name=>{
   const {poses,evaluate,ink,canvas,angles,studies,old,baseline}=foundation
   const n=poses.map(p=>evaluate(p)),neutral=n[0]
   const views=Object.entries(angles),labels=['Silhouette','Structural','Skeletal']
   const cols={Turnaround:6,Regions:3,Postures:7,C03:2,Contacts:3}[name],w={Turnaround:305,Regions:498,Postures:338,C03:480,Contacts:430}[name],h={Turnaround:458,Regions:340,Postures:345,C03:398,Contacts:352}[name]
   const rows={Turnaround:3,Regions:6,Postures:7,C03:4,Contacts:3}[name]
   const img=canvas(w*cols,rows*(h+40)+68),g=img.getContext('2d'),c=canvas(w,h)
   g.fillStyle='white';g.fillRect(0,0,img.width,img.height)
   g.fillStyle='#191a1e';g.font='600 23px Arial';g.fillText('MotionForge   /   '+({Turnaround:'Orthographic reference',Regions:'Anatomical regions',Postures:'49 posture anchors',C03:'C03   /   Integrity 01',Contacts:'Contact studies'}[name]),23,39)
   let i=0,same=0,checks=0
   const point=(x,y,z)=>neutral.nodes.Pelvis.p.clone().set(x,y,z)
   function draw(f,m,v,label,engine=ink,sites=false){
    const a=(i%cols)*w,b=68+Math.floor(i/cols)*(h+40)
    const map=engine.draw(c.getContext('2d'),f,m,v,w,h,'',sites)
    g.drawImage(c,a,b);g.fillStyle='#232327';g.font='500 16px Arial';g.textAlign='center';g.fillText(label,a+w/2,b+h+19)
    g.fillStyle='#e5e6ea';g.fillRect(a+9,b-6,w-18,1)
    i++
    return JSON.stringify(map)
   }
   if(name==='Turnaround'){
    const maps={}
    labels.forEach((label,m)=>views.forEach(([angle,yaw])=>{
     const map=draw(neutral,m,{ctr:point(0,.88,0),span:1.95,yaw,tilt:0},angle+'   /   '+label)
     if(m){checks++;if(map===maps[angle])same++}else maps[angle]=map
    }))
   }
   if(name==='Regions')for(const [label,ctr,span,yaw,tilt] of [
    ['Cervical & shoulder',point(0,1.48,0),.646,22,0],['Spine & pelvis',point(0,1.16,0),.79,157,2],['Elbow & forearm',point(.281,1.083,0),.475,15,0],['Wrist & hand',point(.317,.79,.06),.30,84,0],['Hip & knee',point(0,.736,0),.743,22,0],['Ankle & toes',point(.144,.032,.068),.336,23,63]
   ]){
    let first
    labels.forEach((l,m)=>{
     const camera=label.startsWith('Wrist')?ink.handView(neutral,'Left',0,0,w/h):{ctr,span,yaw,tilt}
     const map=draw(neutral,m,camera,label+'   /   '+l)
     if(m){checks++;if(map===first)same++}else first=map
    })
   }
   if(name==='Postures')n.forEach((f,j)=>draw(f,1,ink.fit(f,[5,38,40,41,42,43,44,46,47,48].includes(j)?89:32,3,w/h),String(j+1).padStart(2,'0')+'   '+poses[j].name))
   if(name==='C03')for(const [j,ctr,span,yaw,tilt] of [[0,point(.144,.032,.068),.336,23,63],[46,point(0,1.47,0),.895,35,0],[26,point(0,1.001,0),1.79,29,7],[45,point(0,.48,0),1.07,32,5]]){
    const spec={ctr,span,yaw,tilt}
    draw(old.evaluate(old.poses[j]),1,spec,'C03   /   '+poses[j].name,baseline())
    draw(n[j],1,spec,'Integrity 01   /   '+poses[j].name)
   }
   if(name==='Contacts')for(const p of [poses[4],poses[5],studies.G[1],studies.H[0],poses[47],poses[44],poses[38],poses[28],studies.B[4]]){
    const f=evaluate(p)
    draw(f,1,ink.fit(f,p.board?38:71,4,w/h),p.name,ink,true)
   }
   return {data:img.toDataURL().split(',')[1],same,checks,i}
  },name)
  fs.writeFileSync(folder+name+'.png',Buffer.from(r.data,'base64'))
  assert.equal(r.same,r.checks)
  report[name]={panels:r.i,matchingProjectionPairs:r.same};console.log(name,r.i,r.same)
 }
 report.errors=errors
})
fs.writeFileSync(folder+'diagnostics.json',JSON.stringify(report,null,2))
