// Plan the two runs together on the same clock. Each bot sees the other
// rider's pre-tick state. Save only the resulting controls for cinema/seeking.
import {start,tick,gatesFor} from './state.js'
import {lipsFor} from './route.js'
import {padsFor} from './competition.js'
import {append} from '../../../../ReplayForge/timeline.mjs'
import {hurdles} from './hurdles.js'
import {railX,exit} from './grind.js'

const steering={crown:[8,18,3,1.6],air:[8,15,3,1.4],ridge:[8,10,3,1.6],kestrel:[8,18,3.5,1.6],basin:[8,18,3,1.6],park:[10,18,3.5,1.6]}
const clamp=x=>Math.round(Math.max(-1,Math.min(1,x))*48)/48
function racer(course,athlete,lane,random){
 const q={...start('gates',1,'Mountain',course,'expert'),athlete,x:lane}
 const gates=gatesFor(q),pads=padsFor(q),lips=lipsFor(course),bars=hurdles(q),inputs=[]
 const [lead,distance,gain,damping]=steering[course]
 const bias=(random()-.5)*1.5,commit=.78+.18*random(),look=lead+random()*1.4-.7
 const targets=[...gates.map(g=>({...g})),...pads.map(([x,s],pad)=>({x,s,pad}))].sort((a,b)=>a.s-b.s)
 for(const [i,g] of targets.entries()){
  const width=g.pad==null?2.1:.78
  let aim=0
  for(const h of [targets[i-1],targets[i+1]])if(h&&Math.abs(h.s-g.s)<28)aim+=(h.x-g.x)*Math.min(.7,(28-Math.abs(h.s-g.s))/32)
  g.x+=Math.max(-width,Math.min(width,aim))
  const variance=course==='ridge'?.25:g.pad==null?1:.63
  g.x+=variance*(bias+random()-.5)
  if(course==='ridge'&&g.s===1646)g.x=3
 }
 // A shuffled bag covers both heel hands and both toe hands without
 // forcing a particular trick on a particular jump or rider.
 const bag=[],moves=lips.map((s,i)=>{
  if(!bag.length)bag.push('Melon','Stalefish','Weddle','Indy')
  const grab=bag.splice(Math.floor(random()*bag.length),1)[0]
  const long=course==='crown'&&i===9
  const flip=random()<(long?.85:.48)?(random()<.5?-1:1):0
  const turns=long?2:random()<.27?2:random()<.34?0:1
  return {grab,flip,spin:turns*(random()<.5?-1:1),pop:random()<.86}
 })
 let index=0,lip=0,bar=0,steer=0,brake=false,tuck=false,side=0
 const u={assist:false}
 return {q,get side(){return side},
  aim(rival){
   if(q.complete)return
   const r=rival.q,behind=r.s-q.s,dx=q.x-r.x
   const reach=course==='ridge'&&q.s>1620&&q.s<1648?12:Math.min(look,q.v*.28)
   while(index<targets.length&&(targets[index].s<=q.s+reach||targets[index].pad<q.padIndex))index++
   const g=targets[index]
   if(q.ticks%8===0){
    const gap=(g?.s??q.s+20)-q.s
    // Make room to pass rather than driving through the other line.
    const close=Math.abs(behind)<3.6&&Math.abs(dx)<1.6
    const pass=close?Math.sign(dx||(lane||-1))*(1.6-Math.abs(dx))*.8:0
    const desired=Math.atan2((g?.x||0)+pass-q.x,Math.max(5,Math.min(gap,distance)))
    steer=clamp(desired*gain-q.heading*damping)
    brake=!!g&&q.v>30&&!q.height&&gap<15&&Math.abs(desired)>.57
    tuck=!brake&&Math.abs(steer)<commit
   }
   if(course==='crown'&&q.s>=1184&&q.s<exit){
    if(!side){
     // Evaluate approach angle, right-line boosts and a clear passing lane.
     const approach=q.x+12*Math.sin(q.heading)-1.8
     side=approach*.38+(q.boost<.6?1.3:.45)+(random()-.5)*6>0?1:-1
     if(rival.side&&Math.abs(behind)<13)side=-rival.side
    }
    steer=q.grind?0:clamp((railX(q.s+10,side)-q.x)*.27-q.heading*1.4)
    tuck=true;brake=false
   }
   while(lip<lips.length&&lips[lip]<=q.s)lip++
   while(bar<bars.length&&bars[bar][1]<=q.s)bar++
   const hurdle=bars[bar],gap=lips[lip]-q.s,move=gap<11?moves[lip]:null
   const hop=hurdle&&hurdle[1]-q.s<q.v*(course==='ridge'?.31:course==='air'?.41:.42)&&!(course==='ridge'&&hurdle[1]===149)&&!q.height&&q.jumpTick<0
   const jump=!!(hop||move?.pop&&(course==='air'||course==='crown')&&gap<=7&&gap>=4)
   const grab=move?.grab||'',flip=move?.flip||0,spin=move?.spin||0
   Object.assign(u,{steer,tuck,brake,jump,grab,flip,spin})
   append(inputs,q.ticks+1,steer,(+tuck)+(brake?2:0)+(jump?4:0)+(flip===1?16:flip===-1?32:0),spin,grab,q.surface)
  },
  advance(){if(!q.complete)tick(q,u)},
  record(){
   if(!q.complete)throw Error('Expert race did not finish')
   return {version:q.revision,lane,athlete,course,pace:q.pace,mode:q.mode,run:q.run,inputs,ticks:q.ticks,score:q.score,time:q.ticks/120+2*(q.gate-q.score)}
  }
 }
}
export function newDuel(course,random=Math.random){
 const plan=planDuel(course,random)
 let step
 do{step=plan.next()}while(!step.done)
 return step.value
}
export function* planDuel(course,random=Math.random){
 const lane=random()<.5?0:2.75
 const a=racer(course,'female',lane,random),b=racer(course,'male',2.75-lane,random)
 for(let i=0;i<36000&&(!a.q.complete||!b.q.complete);i++){
  if(a.q.s>b.q.s||a.q.s===b.q.s&&lane){a.aim(b);b.aim(a)}
  else{b.aim(a);a.aim(b)}
  a.advance();b.advance()
  if(i%128===127)yield
 }
 return {lap:a.record(),challenger:b.record()}
}
