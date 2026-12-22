import {rideRail} from './grind.js'
import {lengths,crownGates,spans,divide,spread,forkStart,forkEnd,bypass,rampFactor,cliff,fade,fall} from './crown.js'
import {controlAir,flyChain,rampStyle} from './air-chain.js'
import {checkBar} from './hurdles.js'
import {onGold,iceGates,airtime,crossing} from './air.js'
import {pads,paces,accelerate,extraGates,extended} from './competition.js'
import {advanceHair} from "./plume.js"
import {bankGain,bankRoll,bankRise,winding,ridgeGates,bearing,courses,elevation,pitch,distanceFactor,sector,deposit,loose,lipsFor,ramp,snowY as surfaceY,takeoffPitch,blend} from './route.js'
// Local coordinates are metres across and down the snow plane. Positive heading points right.
export const step=1/120,limit=(x,a,b)=>Math.max(a,Math.min(x,b))
export const surfaces={
 Groomed:{drag:1,grip:1,spray:.54},
 Powder:{drag:1.35,grip:.82,spray:1.5},
 Packed:{drag:.93,grip:.72,spray:.22},
 Rippled:{drag:1.06,grip:.94,spray:.74}
}
export const gates=[0,-5,4,-4,4,6,-2,-6,3,0].map((x,i)=>({x,s:40+i*41,width:3.2}))
const long=[gates.concat(extraGates),ridgeGates.concat(extraGates)]
const marathon=long.map(section=>section.concat(...[1,2].map(part=>section.map(({s,x,width},i)=>{
 const at=s+part*705
 const pad=pads.find(([,p])=>Math.abs(at-p)<15)
 return {s:at,x:pad?pad[0]:(part===1?-x:Math.round(5.7*Math.sin(i*1.97+.4))),width}
}))))
const gs=(id,extra)=>marathon[0].filter(g=>g.s<lengths[id]-12).concat(extra.map(([s,x])=>({s,x,width:3.7})))
const revised={crown:crownGates,air:iceGates.concat([2150,2172,2292].map(s=>({s,x:2,width:4.5}))),park:gs('park',[[2114,2],[2208,-3]]),ridge:marathon[1],kestrel:gs('kestrel',[]),basin:gs('basin',[])}
export const gatesFor=q=>(q.revision??8)>=8?revised[q.course]:q.course==='air'?iceGates:q.pace==='classic'?(winding(q.course)?ridgeGates:gates):(q.revision===3?long:marathon)[+winding(q.course)]
export const finishFor=q=>(q.revision??8)>=8?lengths[q.course]:q.pace==='classic'?459:q.revision===3?705:extended
export const finish=extended
export function start(mode='free',run=1,surface='Groomed',course='kestrel',pace='sport'){
 return {schema:5,revision:11,missedAt:-120,pop:false,tucked:false,bank:0,pace,boost:0,hits:0,padIndex:0,flip:0,flipAngle:0,flipAt:.13,pendingFlip:0,chain:0,course,run,mode,surface,ticks:0,seq:0,s:0,x:0,v:0,heading:0,edge:0,yaw:0,
 camera:0,compress:0,height:0,vy:0,jumpTick:-1,initialFlex:0,dip:0,lift:0,flight:0,absorb:0,phase:"",transfer:0,rampId:-1,launchS:0,launchY:0,launchRate:0,launchV:0,hang:0,runIn:0,
 turns:0,rotation:0,grabbing:'',grab:0,style:0,peak:0,airtime:0,tip:0,manual:false,fromStyle:false,grabAt:0,spinAt:0,pendingSpin:0,pendingGrab:'',impact:0,cool:0,brake:0,requested:0,
 gate:0,score:0,complete:false,fromJump:false,boundary:false,segment:sector(0,course),drop:0,grade:-pitch(0,course),snow:surface}
}
const ease=(a,b,rate)=>a+(b-a)*(1-Math.exp(-rate*step))
export function tick(q,u={},notify=()=>{}){
 if(q.complete)return
 const oldSpeed=q.v
 q.tucked=!!u.tuck
 const crown=q.course==='crown'
 const lips=lipsFor(q.course,q.revision),big=q.course==='air'||crown
 const auto=q.revision<9&&u.assist!==false&&!crown
 const finalApproach=q.revision>=8&&q.s>=finishFor(q)-75
 const snowY=s=>surfaceY(s,q.course)
 const finish=finishFor(q),modern=q.pace!=='classic'
 const event=(name,data={})=>notify({name,id:q.run+'-'+(++q.seq),tick:q.ticks,...data})
 q.snow=q.surface==='Mountain'?deposit(q.s,q.x,q.course):q.surface
 const snow=surfaces[q.snow]
 let air=q.height>0
 const touch=u.pad>0&&u.pad<=7||u.pad===14||u.pad===15
 const instant=touch&&!air
 // A tap on snow gets lift now, including while the automatic ramp is loading.
 // At the crest continue the same jump from its current height on the ramp arc.
 const carry=air&&q.padAir&&q.rampId<0&&q.padLip>=0&&q.s>=lips[q.padLip]
 if(instant){q.jumpTick=-1;q.cool=0}
 if(instant||air&&u.pad)controlAir(q,instant?0:u.pad>=14?8+u.pad%2:u.pad>7?u.pad-6:u.pad,u.legacyPad,!touch)
 if(carry){q.rampId=q.padLip;q.padLip=-1;air=false}
 const l=q.surface==='Mountain'?loose(q.s,q.x,q.course):0
 const resistance=q.surface==='Mountain'?1+.17*l:snow.drag
 q.ticks++
 if(q.ticks===1){event('DescentStarted');event('RouteSelected',{mode:q.mode})}
 q.requested=limit(u.steer||0,-1,1)
 // Release the old edge before loading the new one. Knees lead the torso.
 const edgeLimit=limit((11.3-Math.abs(q.x))/3.6,0,1)
 const targetEdge=q.requested*q.x>0?q.requested*edgeLimit:q.requested
 q.edge=ease(q.edge,targetEdge,air?4:10)
 q.transfer=ease(q.transfer,q.edge,7)
 q.brake=ease(q.brake,u.brake?1:0,9)
 q.cool=Math.max(0,q.cool-step)
 const flip=u.flip===1?1:u.flip===-1?-1:0
 const rampAhead=lips.some(s=>s>q.s&&s-q.s<=Math.max(12,q.v*1.12))&&q.v>8
 const choice=['Melon','Stalefish','Indy'].includes(u.grab)?u.grab:u.grab?'Weddle':''
 // A fresh press can interrupt recovery. Direction changes alone never skip a ramp.
 const pressed=instant||q.revision>=5&&u.jump&&!q.fromJump&&!air
 if(pressed&&q.jumpTick<0)q.cool=0
 const nextLip=lips.findIndex(s=>s>q.s)
 const gapToLip=lips[nextLip]-q.s,protectedGap=crown?[2,3,6,9].includes(nextLip):big&&crossing(nextLip)
 const groundedLane=crown&&bypass(lips[nextLip])&&q.x< -5
 const timed=!groundedLane&&q.revision>=6&&pressed&&onGold(gapToLip)
 // Keep a premature hop from stranding the rider over a fissure.
 const guard=protectedGap&&gapToLip<Math.max(13,q.v*1.10,crown?58:0)
 const request=instant||!finalApproach&&!guard&&(pressed||!rampAhead&&((u.jump&&!q.fromJump)||((u.spin||u.grab||flip)&&!q.fromStyle)))
 if(rampAhead&&q.jumpTick<0){
   if(flip)q.pendingFlip=flip
   if(u.spin)q.pendingSpin=u.spin
   if(choice)q.pendingGrab=choice
 }else if(!rampAhead){q.pendingFlip=0;q.pendingSpin=0;q.pendingGrab=''}
 q.fromJump=!!u.jump;q.fromStyle=!!(u.spin||u.grab||flip)
 const smooth=x=>{x=limit(x,0,1);return x*x*(3-2*x)}
 const glide=u.tuck?.72:.09+.38*Math.abs(q.edge)+.11*q.brake
 const approach=gapToLip<=Math.max(1.2,.37*q.v*Math.cos(q.heading)/distanceFactor(q.s,q.course))
 const i=approach||timed||protectedGap&&gapToLip<11?nextLip:-1
 if(i>=0&&q.revision>=6&&!air&&q.jumpTick<0)q.cool=0
 const rampLaunch=!instant&&!groundedLane&&i>=0&&(q.v>8||protectedGap||timed)
 if(q.jumpTick<0&&!air&&!q.cool&&(request||rampLaunch)){
   if(q.revision>=9){q.manualStyle=false;q.routine=null;q.heldStyle=null}
   q.jumpTick=0;q.initialFlex=q.compress;q.peak=0;q.rampId=rampLaunch?i:-1;q.pop=false
   q.runIn=i<0?0:lips[i]-q.s
   q.flipAt=.13
   q.flip=q.pendingFlip||flip;q.pendingFlip=0
   q.turns=q.pendingSpin||u.spin||(!q.flip&&auto&&q.rampId>=0?[1,-1,2,1,-1,2][i%6]:0)
   q.grabbing=q.pendingGrab||choice||(auto&&q.rampId>=0?['Weddle','','Weddle','Indy','Indy','Weddle'][i%6]:'')
   q.manual=!!(q.pendingSpin||u.spin);q.pendingSpin=0;q.pendingGrab='';q.grabAt=q.revision>=4&&u.assist!==false&&!choice?.205:.13;q.spinAt=q.revision>=4&&!q.manual?.145:.055
   if(instant){
    q.padLip=groundedLane||nextLip<0||gapToLip>48?-1:nextLip
    q.turns=q.flip=0;q.grabbing='';q.manual=true
   }
   event('JumpPreparation',{lip:q.rampId})
 }
 if(timed&&(instant||q.rampId===nextLip)&&q.jumpTick>=0&&!q.pop){
   q.pop=true
   event('PerfectPop',{lip:q.rampId})
 }
 if(q.jumpTick>=0&&!q.padAir){
   if(flip&&!q.flip&&q.flight<=(big?.57:q.revision>=5?.41:q.revision>=4?.23:.12)&&(!air||q.hang>=96)){
    q.flip=flip
    q.flipAt=Math.max(.13,q.flight)
    if(!q.manual&&!q.rotation)q.turns=0
   }
   if(choice&&(!q.grabbing||q.flight<=q.grabAt)&&q.flight<(big?.6:q.revision>=5?.51:.46)){
    q.grabbing=choice;q.grabAt=Math.max(.13,q.flight)
   }
   if(q.revision>=4&&u.spin&&q.flight<=q.spinAt&&(!air||q.hang>=95)){
    q.turns=Math.abs(u.spin)>1&&air&&q.hang<156?Math.sign(u.spin):u.spin
    q.manual=true
   }
   if(u.spin&&!q.manual&&q.rotation===0&&q.flight<(big?.57:q.revision>=5?.41:.27)){q.turns=q.revision>=4&&Math.abs(u.spin)>1&&air&&q.hang<156?Math.sign(u.spin):u.spin;q.manual=true;q.spinAt=Math.max(.055,q.flight)}
 }
 q.flipAngle=0;q.phase='';q.dip=q.lift=q.flight=q.absorb=q.grab=q.rotation=0
 q.tip=takeoffPitch(q.s,q.course)-pitch(q.s)
 if(q.jumpTick>=0&&!air){
   const gap=q.rampId<0?0:lips[q.rampId]-q.s
   // Preserve the authored crouch and push-off in 12 simulation ticks.
   // Jump tick 44 remains the origin of the existing ballistics.
   const t=instant||carry?44:q.rampId<0?(q.revision>=5?Math.min(44,Math.round(q.jumpTick*12/44+1)*44/12):q.jumpTick+1):(gap<=0||q.v<5&&!protectedGap&&!q.pop?44:1+42*(1-gap/q.runIn))
   q.jumpTick=t
   const drive=smooth((t-28)/16)
   q.dip=smooth(t/28)*(1-drive);q.lift=drive
   q.compress=q.initialFlex+(1.05-q.initialFlex)*smooth(t/28)-1.17*drive
   q.phase=t<=28?'Crouch':'Push off'
   if(t>=44){
    // Launch on the first tick over the crest. Even a few cm early can put
    // a fast rider inside the last uphill face before the first airborne tick.
    if(q.rampId>=0&&gap>0){q.rampId=-1;q.turns=0;q.grabbing=''}
    q.launchS=q.s;q.launchY=snowY(q.s)+(carry?q.height/Math.cos(pitch(q.s,q.course)):0)
    q.launchRate=q.v*Math.cos(q.heading)/distanceFactor(q.s,q.course)
    if(q.rampId>=0){
     const lip=lips[q.rampId]
     const gradient=(snowY(lip)-snowY(lip-.65))/.65
     q.launchV=limit(q.launchRate*gradient+1.4,.65,5.6)
     // Set the departure angle against the downhill landing. Preserve room for
     // recovery before the following lip, even at Expert speed on a steep pitch.
     if(q.revision>=4){
      const natural=1.85+Math.min(.25,Math.max(0,gradient)*.6)
      // Leave room for landing and recovery at the higher approach speed.
      const duration=q.revision>=5?Math.min(natural,(q.rampId===17?57:68)/q.launchRate):natural
      const target=snowY(q.launchS+q.launchRate*duration)
      q.launchV=Math.min(q.launchV,(target-q.launchY)/duration+5.4*duration)
     }
     // Find the first descending crossing of the actual landing surface, in simulation ticks.
     let k=2
     for(;k<420;k++){
      const f=k*step
      if(q.launchY+q.launchV*f-5.4*f*f<=snowY(q.launchS+q.launchRate*f))break
     }
     q.hang=k
     // Retain a downhill landing on a faster, longer arc. Cap the carry so
     // even a boosted expert can set up for the next takeoff.
     if(crown){
      const seconds=spans[q.rampId]+(q.pop?.35:0)
      const last=q.rampId===9
      q.launchRate=limit(q.launchRate,last?29:24,last?44:45)
      const end=snowY(q.launchS+q.launchRate*seconds)
      q.launchV=(end-q.launchY)/seconds+5.4*seconds
      q.hang=k=Math.round(seconds/step)
     }else if(big||q.pop){
      const seconds=(big?(airtime(q.rampId)??2.5):k*step)+(q.pop?.35:0)
      const reach=big?(q.rampId>=13?96:122):(q.rampId===17?66:77)
      const floor=big&&crossing(q.rampId)?29:0
      q.launchRate=limit(q.launchRate,floor,reach/seconds)
      const end=snowY(q.launchS+q.launchRate*seconds)
      q.launchV=(end-q.launchY)/seconds+5.4*seconds
      q.hang=k=Math.round(seconds/step)
     }
     if(k<156&&Math.abs(q.turns)>1)q.turns=Math.sign(q.turns)
     if(k<96)q.flip=0
     if(k<95)q.turns=0
    }else{q.hang=103;q.launchV=4.65;if(q.revision>=4)q.turns=Math.sign(q.turns)}
    if(instant&&finalApproach){
     // Avoid carrying a flat-ground hop past the finish line.
     q.hang=Math.max(2,Math.min(q.hang,Math.floor((finish-q.s)*120/Math.max(1,q.v))))
     q.launchV=.045*(q.hang+1)
    }
    q.vy=q.launchV;event(carry?'RampCarry':'JumpStarted',{lip:q.rampId,pop:q.pop,flip:q.flip,turns:q.turns})
   }
 }else if(!air&&!q.cool)q.compress=ease(q.compress,glide,13)
 const flying=q.vy||air
 if(flying){
   if(air)q.jumpTick++
   const elapsed=q.jumpTick-43,t=elapsed*step
   q.vy-=10.8*step
   const f=q.flight=limit((elapsed-1)/(q.hang-1),0,1)
   if(q.rampId>=0){
    const next=q.launchS+q.launchRate*t
    q.height=(q.launchY+q.launchV*t-5.4*t*t-snowY(next))*Math.cos(pitch(next,q.course))
    q.tip=.41*(1-smooth(f/.37))-.09*Math.sin(f*Math.PI)
    q.heading=ease(q.heading,.41*q.edge,3)
   }else q.height+=q.vy*step
   q.peak=Math.max(q.peak,q.height)
   rampStyle(q,u,elapsed,event)
   if(q.padAir){
    flyChain(q,q.hang-elapsed+1,event)
   }else{
   q.grab=q.grabbing?smooth((f-q.grabAt)/Math.min(.23,.62-q.grabAt))*(1-smooth((f-.63)/.22)):0
   q.rotation=q.turns*2*Math.PI*(q.revision>=10?limit((f-q.spinAt)/(1-q.spinAt),0,1):smooth((f-q.spinAt)/(.945-q.spinAt)))
   q.phase=f<.15?'Takeoff':f>.84?'Reach':q.turns?(360*Math.abs(q.turns))+'°'+(q.grab>.48?' + '+q.grabbing:''):q.grab>.48?q.grabbing:'Flight'
   q.flipAngle=q.flip*2*Math.PI*smooth((f-q.flipAt)/(.87-q.flipAt))
   if(q.flip&&f>.13&&f<.87)q.phase=(q.flip>0?'Front flip':'Back flip')+(q.grab>.48?' + '+q.grabbing:'')
   }
   q.lift=1-smooth(f/.42)
   q.compress=-.12+.98*smooth(f/.44)-.69*smooth((f-.57)/.43)
   if(q.padAir&&q.rampId<0&&q.padLip>=0&&q.s<lips[q.padLip]&&lips[q.padLip]-q.s<=Math.cos(q.heading)*q.v*step/distanceFactor(q.s,q.course)){
    q.height=Math.max(.01,q.height);q.hang=Math.max(q.hang,elapsed+1)
   }
   if(q.height<=0||elapsed>=q.hang){
     const points=q.padAir?q.padPoints:(q.flip&&f>=.87?450:0)+(Math.abs(q.rotation-q.turns*2*Math.PI)<.001?Math.abs(q.turns)*360:0)+(q.grabbing&&f>=.85?100:0)
     let earned=points
     if(q.mode==='freestyle'){
      const clean=points>0&&Math.abs(q.x)<10.9&&Math.abs(q.yaw-q.heading)<.27&&!u.brake
      q.chain=clean?Math.min(4,q.chain+1):0
      earned=clean?Math.round(points*(1+.25*(q.chain-1))):0
     }
     q.style+=earned;q.airtime=t
     if(q.padAir){
      q.turns=q.lastSpin;q.flip=q.lastFlip;q.grabbing=q.lastGrip
      q.padAir=false;q.layers=null;q.rolls=q.holds='';q.roll=q.hold=0
     }
     event('LandingCompleted',{lip:q.rampId,pop:q.pop,flip:q.flip,turns:q.turns,grab:!!q.grabbing,grabName:q.grabbing,moves:q.padMoves||'',peak:q.peak,seconds:t,points:earned,chain:q.chain})
     q.padMoves='';q.flipAngle=q.flip=q.vy=q.height=q.rotation=q.grab=q.flight=0;q.jumpTick=-1;q.cool=.46
   }
 }
 if(q.jumpTick<0)q.pop=false
 q.impact=Math.max(0,1-(.46-q.cool)*4.5)
 if(q.cool){
   const t=.46-q.cool
   q.absorb=smooth(t/.115)*(1-smooth((t-.115)/.345))
   q.phase=t<.115?'Absorb':'Recover'
   q.compress=.17+.84*q.absorb+(glide-.17)*smooth((t-.115)/.345)
 }
 if(modern)accelerate(q,event)
 if(!q.height){
   const factor=paces[q.pace]||1
   const normal=7.5*Math.min(1,q.boost*2)+factor*(17.7+(u.tuck?6:0)-3*Math.abs(q.edge))/resistance
   const gravity=9.81*(Math.sin(q.grade)-.234)*Math.cos(q.heading)
   if(q.revision>=5){
    // Metres per second. Preserve free glide, braking and boost headroom.
    const tucked=u.tuck&&!u.brake
    const target=tucked?({cruise:40,sport:41.25,expert:42.5}[q.pace]
      +6*Math.min(1,q.boost*2)-2.3*Math.abs(q.edge)-3*(resistance-1)):normal
    const grade=tucked?limit(gravity,-1,1.6):gravity
    q.v=limit(q.v+step*((target-q.v)*(tucked?1.18:.60)+grade-23*q.brake),0,48)
   }else q.v=limit(q.v+step*((normal-q.v)*.50+gravity-q.brake*(modern?21:16)),0,modern?39:25)
   q.heading=ease(q.heading,.54*q.edge,5*snow.grip)
 }
 // Cross-slope gravity guides the board back down the wall. Steering still controls the line.
 if(q.revision>=4&&!q.height&&q.v>1){
  q.heading-=Math.sin(q.bank)*step*(.88+9.81/Math.max(7,q.v))
 }
 q.yaw=ease(q.yaw,q.heading+q.edge*(1.1-snow.grip)*.29+q.brake*.42,14)
 q.camera=ease(q.camera,.32*q.heading,3.8)
 advanceHair(q)
 // Moving into a turn without edging carries the rider toward the outside.
 if(winding(q.course)){
  const bend=bearing(q.s+2,q.course)-bearing(q.s-2,q.course)
  q.heading-=.29*bend*.25*q.v*step
 }
 if(crown&&q.rampId===9&&q.height)q.v=Math.max(q.v,29)
 const previous=q.s
 let x=q.x+Math.sin(q.heading)*q.v*step
 if(crown&&!air&&q.rampId<0){
  for(const p of lips)if(bypass(p)&&q.s>=p-1&&q.s<p+(p===2205?65:17)&&q.x<=-5)x=Math.min(-5.25,x)
 }
 q.x=limit(x,-11.85,11.85)
 if(q.x!==x){q.heading*=.83;q.v*=.986}
 if(q.x!==x&&!q.boundary)event('RecoveryInitiated')
 q.boundary=q.x!==x
 if(q.boundary)q.chain=0
 q.s+=flying&&q.rampId>=0?q.launchRate*step:Math.cos(q.heading)*q.v*step/distanceFactor(q.s,q.course)
 if(crown&&q.revision>=11)rideRail(q,previous,oldSpeed,u.brake,event)
 else if(crown&&q.s>=forkStart-14&&q.s<=forkEnd){
  if(previous<forkStart-14){q.line=q.x>divide(q.s)?1:-1;event('RouteFork',{lane:q.line})}
  const side=q.line||-1, gap=(q.x-divide(q.s))*side
  const safe=3.62*fade(forkStart-14,forkStart+1,q.s)
  if(gap<safe){q.x=divide(q.s)+side*safe;q.heading=side*Math.max(0,side*q.heading);q.v*=.997}
 }
 if(q.revision>=8&&q.s>=finish)q.s=finish
 if(q.mode!=='free'&&q.s>finish&&!q.height&&q.s-finish<.25)q.s=finish
 if(q.revision>=4&&!q.grind)q.bank=bankRoll(q.x,q.s)*(1-blend(0,.8,q.height))
 checkBar(q,previous,event)
 q.drop=-snowY(q.s)-(q.revision>=4?bankRise(q.x,bankGain(q.s)):0);q.grade=-takeoffPitch(q.s,q.course);q.segment=sector(q.s,q.course)
 if((q.mode==='freestyle'||q.mode==='free'&&q.revision>=8)&&q.s>=finish&&!q.height){q.complete=true;event('RouteCompleted',{score:q.style})}
 if(q.mode==='gates'){
   const g=gatesFor(q)[q.gate]
   if(g&&q.s>=g.s){
    const hit=Math.abs(q.x-g.x)<g.width
    if(hit){q.score++;event('ChallengeCompleted',{gate:q.gate})}else event('GateMissed',{gate:q.gate})
    q.gate++
   }
   if(q.s>=finish&&!q.height){q.complete=true;event('RouteCompleted',{score:q.score})}
 }
}

export function runner(initial=start()){
 let q=initial,acc=0,suspended=false,queue=[]
 return {
  get state(){return {...q}},get paused(){return suspended},
  advance(seconds,u,onStep){
   if(suspended)return
   acc+=limit(seconds,0,.15)
   while(acc+1e-10>=step&&!q.complete){
    const command=typeof u==="function"?u(q):u
    tick(q,command,e=>queue.push(e));acc-=step;onStep?.({...q},command)
   }
  },
  drain(){return queue.splice(0)}, suspend(){suspended=true},resume(){suspended=false},
  serialize(){return JSON.stringify({q,acc})},
  restore(str){
    const f=JSON.parse(str),r=f?.q
    if(r&&r.revision<7)r.missedAt=-120
    if(r&&r.revision<6)r.pop=false
    if(!r||r.schema!==5||![4,5,6,7,8,9,10,11].includes(r.revision)||!Object.hasOwn(courses,r.course)||!(r.surface==='Mountain'||Object.hasOwn(surfaces,r.surface))||!['free','gates','freestyle'].includes(r.mode)||
       Object.entries(start()).some(([k,v])=>typeof r[k]!==typeof v||typeof v==='number'&&!Number.isFinite(r[k]))||
       !Number.isFinite(f.acc)||f.acc< -1e-8||f.acc>.16||!Number.isInteger(r.gate)||r.gate<0||r.gate>gatesFor(r).length||
       r.v<0||r.v>(r.revision>=5?48:39)||!Object.hasOwn(paces,r.pace)||r.s<0||r.height<0)throw Error('Invalid practice checkpoint')
    q=r;acc=f.acc;queue=[];suspended=true
  }
 }
}
export function anchors(q){
 const along=(d)=>[q.x+Math.sin(q.yaw)*d,q.height,q.s+Math.cos(q.yaw)*d]
 return {root:along(0),nose:along(.79),tail:along(-.79),left:along(.27),right:along(-.27),
 contact:q.height?null:along(0),body:[q.x+.15*q.edge,.93+q.height-.22*q.compress,q.s]}
}
export function reversal(t){
 const p=[[0,0],[1,0],[1.6,-.44],[2.6,-1],[3.4,-1],[4.3,0],[4.9,0],[5.6,.45],[6.6,1],[7.5,1],[8.5,0],[10,0]]
 t=t%10
 for(let i=1;i<p.length;i++)if(t<=p[i][0]){
   const [a,x]=p[i-1],[b,y]=p[i]
   return x+(t-a)/(b-a)*(y-x)
 }
}
