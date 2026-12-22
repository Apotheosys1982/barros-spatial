// Plan once using the same 120 Hz board simulation. Only recorded inputs ship.
import {railX,hurdles,start,tick,courses,gatesFor,lipsFor,padsFor,replay,extended} from '../local/sim.mjs'
import fs from 'node:fs'
import {append} from '../../../ReplayForge/timeline.mjs'
const demos={},challengers={},stats={}
// Tune lookahead and heading correction for the new approach speeds on each trail.
const steering={crown:[8,18,3,1.6],air:[8,15,3,1.4],ridge:[8,10,3,1.6],kestrel:[8,18,3.5,1.6],basin:[8,18,3,1.6],park:[10,18,3.5,1.6]}
for(const other of [false,true])for(const course in courses){
 const [lead,distance,gain,damping]=steering[course]
 const q=start('gates',1,'Mountain',course,'expert'),gates=gatesFor(q),inputs=[],events=[],miss=[],got=new Set()
 if(other)q.x=2.75
 const lips=lipsFor(course),pads=padsFor(q)
 const targets=[...gates.map(g=>({...g,kind:'gate'})),...pads.map(([x,s])=>({x,s,kind:'pad',width:1.7}))].sort((a,b)=>a.s-b.s)
 // Aim for the inside of the opening when two objectives are close together.
 for(let i=0;i<targets.length;i++){
  const g=targets[i],near=targets.slice(Math.max(0,i-1),i+2).filter(h=>h!==g&&Math.abs(h.s-g.s)<28)
  if(!near.length)continue
  const aim=near.reduce((v,h)=>v+(h.x-g.x)*Math.min(.7,(28-Math.abs(h.s-g.s))/32),0)
  const width=g.kind==='gate'?2.1:.78
  g.x+=Math.max(-width,Math.min(width,aim))
 }
 // Set up on the inside edge before the sharp reversal on Switchback.
 if(course==='ridge')targets.find(g=>g.s===1646).x=3
 if(other)for(const g of targets)g.x+=course==='ridge'?.08:g.kind==='pad'?.78:1.32
 let steer=0,tuck=false,brake=false,braked=0
 while(!q.complete&&q.ticks<36000){
  const g=targets.find(g=>g.s>q.s+(course==='ridge'&&q.s>1620&&q.s<1648?12:Math.min(lead,q.v*.28))&&(g.kind==='gate'||!got.has(g.s)))
  if(q.ticks%8===0){
   const gap=(g?.s||extended)-q.s,goal=g?.x||0
   const desired=Math.atan2(goal-q.x,Math.max(5,Math.min(gap,distance)))
   steer=Math.round(Math.max(-1,Math.min(1,desired*gain-q.heading*damping))*48)/48
   brake=!!g&&q.v>30&&!q.height&&gap<15&&Math.abs(desired)>.57
   tuck=!brake&&Math.abs(steer)<.88
  }
  if(course==='crown'&&q.s>=1198&&q.s<1470){
   // Opposite rails. Stay clear of steering targets on the far bank until release.
   const aim=railX(q.s+10,other?1:-1)
   steer=q.grind?0:Math.round(Math.max(-1,Math.min(1,(aim-q.x)*.27-q.heading*1.4))*48)/48
   tuck=true;brake=false
  }
  if(brake)braked++
  const i=lips.findIndex(s=>s>q.s&&s-q.s<11)
  const hurdle=hurdles(q).find(([,s])=>s>q.s)
  const hop=hurdle&&hurdle[1]-q.s<q.v*(course==='ridge'?.31:course==='air'?.41:.42)&&!(course==='ridge'&&hurdle[1]===149)&&!q.height&&q.jumpTick<0
  const jump=hop||(course==='air'||course==='crown')&&i>=0&&lips[i]-q.s<=7&&lips[i]-q.s>=4
  const grab=i<0?'':(other?['Stalefish','Melon','Indy','Weddle']:['Melon','Stalefish','Weddle','Indy'])[i%4]
  const flip=course==='crown'&&i===9?1:[1,-1,0,0,1,-1,0,-1,0,1,0,-1,1,0,0,0,1,-1][i]||0
  const direction=course==='crown'&&i===9?2:[0,0,2,-1,1,-1,-2,0,1,0,2,1,0,-2,1,-1,-1,0][i]||0
  const spin=other?-direction:direction
  append(inputs,q.ticks+1,steer,(+tuck)+(brake?2:0)+(jump?4:0)+(flip===1?16:flip===-1?32:0),spin,grab,q.surface)
  tick(q,{steer,jump,tuck,brake,assist:false,flip,spin,grab},e=>{
   if(e.name==='GateMissed')miss.push([gates[e.gate].s,gates[e.gate].x,+q.x.toFixed(1)])
   if(e.name==='Boost')got.add(pads[e.index][1])
   events.push(e)
  })
 }

 const lap=(other?challengers:demos)[course]={version:q.revision,lane:other?2.75:0,time:q.ticks/120+2*(q.gate-q.score),athlete:other?'male':'female',course,pace:'expert',mode:'gates',run:1,inputs,ticks:q.ticks,score:q.score}
 const check=replay(lap).at(lap.ticks)
 if(!check.complete||q.score!==check.score||q.style!==check.style||q.hits!==check.hits)throw Error(course)
 const air=events.filter(e=>e.name==='LandingCompleted'&&e.lip>=0)
 for (const [x,s] of pads)if(!got.has(s)){let r=replay(lap);let a=0,b=q.ticks;while(a<b){let m=(a+b)>>1;if(r.at(m).s<s)a=m+1;else b=m};let u=r.at(a); console.log(s,'x',x,u.x.toFixed(1),'y',u.height.toFixed(1))}
 console.log(course,q.score,gates.length,JSON.stringify(miss),q.hits,pads.filter(([,s])=>!got.has(s)).map(([,s])=>s),braked,air.length,)
 stats[(other?"duel-":"")+course]={gates:gates.length,score:q.score,hits:q.hits,seconds:q.ticks/120,brakeSeconds:braked/120,air,bar:events.filter(e=>e.name.startsWith("Hurdle"))}
}
fs.writeFileSync('lab/src/challengers.json',JSON.stringify(challengers))
fs.writeFileSync('lab/src/expert.json',JSON.stringify(demos))
fs.writeFileSync('proof/expert.json',JSON.stringify(stats,null,2))
