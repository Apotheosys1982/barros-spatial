import {toes,joints,footKey,footLimits,autoBone,appendFoot,sole} from './feet.js'
import {inspect,center} from './whole.js'
export * from './feet.js'
export * from './whole.js'
import {digitKey,ranges,buildDigits,clearance,digits} from './digits.js'
export * from './digits.js'
import {contactSolver} from './contact.js'
export * from './contact.js'
import * as T from 'three'
import {twoBone} from '../../two-bone.mjs'
import {poses,profiles,path} from './poses.js'
export * from './poses.js'
export * from './sequences.js'
export const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),rad=Math.PI/180
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),down=V(0,-1,0)
const rot=(x=0,y=0,z=0)=>Q().setFromEuler(new T.Euler(x*rad,y*rad,z*rad,'YXZ'))
const unit=(v,w)=>Q().setFromUnitVectors(v,w.clone().normalize())
const at=(a,q,x,y,z)=>V(x,y,z).applyQuaternion(q).add(a)
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i]??0,t))
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const smooth=x=>x*x*(3-2*x)
const sides=['Left','Right']
export const lengths={thigh:.44,shin:.435,arm:.305,forearm:.259,hand:.048}
export const properties={Pelvis:[32,56,32],Lumbar:[28,23,25],Thorax:[35,44,28],Cervical:[28,36,23],Head:[39,65,27],Hip:[78,48,46],Knee:[165,14,0],Ankle:[40,24,20],Clavicle:[12,21,21],Shoulder:[105,73,103],Elbow:[146,85,0],Wrist:[26,0,70],Hand:[8,0,8],Toe:[30,0,0]}
const suffix=k=>k.replace(/^(Left|Right)/,'')
export const limits=key=>footKey(key)||autoBone(key)?footLimits(key):digitKey(key)?ranges(key).map(([lo,hi])=>Math.max(-lo,hi)):properties[suffix(key)]
function chain(base,target,pole,a,b,max){
 const delta=target.clone().sub(base),r=delta.length(),min=Math.sqrt(a*a+b*b+2*a*b*Math.cos(max*rad))
 if(r<1e-6)delta.copy(down)
 const tip=base.clone().addScaledVector(delta.normalize(),clamp(r,min,a+b-.00018))
 const guide=pole.clone().normalize()
 if(guide.clone().cross(delta).lengthSq()<.00001)guide.copy(Math.abs(delta.z)<.8?Z:X)
 return [twoBone(base,tip,guide,a,b),tip]
}
export function evaluate(a,b=a,t=0,opt={}){
 const nodes={},digitAngles={},rolls={},contacts=[],pa=profiles[opt.profile||a.profile],pb=profiles[opt.profile||b.profile]
 const prof=pa.slice(0,3).map((v,i)=>mix(v,pb[i],t)),qMix=(f)=>f(a).slerp(f(b),t)
 const air=mix(a.air||0,b.air||0,t),edge=mix(a.edge||0,b.edge||0,t),global=rot(edge)
 const put=(k,parent,p,q=Q())=>{nodes[k]={p,q:q.clone(),parent};return p}
 const rel=(k,parent,xyz,q)=>put(k,parent,at(nodes[parent].p,nodes[parent].q,...xyz),q)
 const spine=(p,u,head=false)=>{
  const [lean,flex=0,yaw=0,roll=0,nod=0]=p.spine
  return rot(lean+flex*u+(head?nod:0),yaw*u+(head?p.look||0:0),roll*u)
 }
 const control=opt.edits||{}
 const orient=(k,q)=>{const edit=control[k];return edit?q.multiply(rot(...edit.map((v,i)=>clamp(v,-limits(k)[i],limits(k)[i])))):q}
 const root=V(...lerp(a.root,b.root,t)).add(V(...(opt.rootOffset||[0,0,0])))
 // A low prone transfer needs horizontal space for both fixed-length leg arcs.
 if((a.prone||b.prone)&&root.y<.51){
  const ankle=lerp(a.feet[0],b.feet[0],t)
  const ankleY=Math.max(ankle[1],sole(qMix(p=>rot(...p.feet[0].slice(3))),0))
  const run=(length,dy)=>Math.sqrt(Math.max(0,length**2-dy**2))
  const min=ankle[2]+run(lengths.thigh,root.y-.064)+run(lengths.shin,ankleY-.064)-.00045
  root.z+=Math.max(0,min-root.z)*smooth(clamp((.51-root.y)/.075))
 }
 const pelvis=put('Pelvis',null,root,orient('Pelvis',qMix(p=>spine(p,0))))
 const axial=(u,key)=>{
  const q=qMix(p=>spine(p,u))
  for(const [name,gain] of [['Pelvis',1],['Lumbar',1],['Thorax',key==='Lumbar'?.23:1]]){
   if(control[name])q.multiply(rot(...control[name].map((v,i)=>gain*clamp(v,-limits(name)[i],limits(name)[i]))))
  }
  return q
 }
 rel('Lumbar','Pelvis',[0,.157,-.016],axial(.36,'Lumbar'))
 rel('Thorax','Lumbar',[0,.177,.016],axial(.81,'Thorax'))
 const baseNeck=axial(1,'Cervical')
 const gaze=qMix(p=>rot(p.spine[4]||0,p.look||0))
 const neck=orient('Cervical',baseNeck.clone().multiply(Q().slerp(gaze,.57)))
 rel('Cervical','Thorax',[0,.184,-.024],neck)
 rel('Head','Cervical',[0,.143,.04],orient('Head',neck.clone().multiply(Q().slerp(gaze,.43))))
 const chest=nodes.Thorax.q
 // Intermediate deformation frames keep the established control hierarchy intact.
 for(const [id,parent,next,offset] of [['LowerLumbar','Pelvis','Lumbar',[0,.08,-.008]],['UpperThorax','Thorax','Cervical',[0,.10,-.013]],['UpperCervical','Cervical','Head',[0,.074,.02]],['Ribs','Thorax','Cervical',[0,.043,.021]]]){
  rel(id,parent,offset,nodes[parent].q.clone().slerp(nodes[next].q,id==='Ribs'?.16:.5))
 }
 sides.forEach((side,i)=>{
  const s=i?-1:1,add=(k,parent,p,q)=>put(side+k,k==='Hip'||k==='Clavicle'?parent:side+parent,p,q)
  const hip=at(pelvis,nodes.Pelvis.q,s*.094,0,0)
  const foot=p=>V(...p.feet[i].slice(0,3)),goal=foot(a).lerp(foot(b),t)
  const footQ=qMix(p=>rot(...p.feet[i].slice(3)))
  const roll=p=>p.board?0:-Math.min(56,Math.max(0,p.feet[i][3]||0))*clamp((.31-p.feet[i][1])/.1)
  const flex=mix(roll(a),roll(b),t)
  const minimum=sole(footQ,flex)
  goal.y=Math.max(goal.y,minimum)
  const pole=V(...lerp(a.poles[i],b.poles[i],t))
  const [knee,ankle]=chain(hip,goal,pole,lengths.thigh,lengths.shin,prof[1])
  const upper=unit(down,knee.clone().sub(hip)),lower=unit(down,ankle.clone().sub(knee))
  const kneeBend=knee.clone().sub(hip).angleTo(ankle.clone().sub(knee))
  lower.multiply(rot(0,s*7*Math.sin(kneeBend)))
  add('Hip','Pelvis',hip,upper);add('Knee','Hip',knee,lower);add('Ankle','Knee',ankle,footQ)
  appendFoot(s,side,add,footQ,ankle,at,rot,flex)
  contacts.push({joint:side+'Ankle',goal,kind:a.board?'binding':goal.y<=minimum+.005?'plant':'target'})
  const lift=mix(a.clav,b.clav,t)
  const clav=at(nodes.Thorax.p,chest,s*.032,.127,.059)
  // Clavicle response is derived from humeral elevation and forward reach.
  const rhythm=p=>{
   const [f,r]=p.arms[i]
   const v=down.clone().applyQuaternion(rot(-f,0,s*r))
   const elevation=Math.acos(clamp(-v.y,-1,1))/rad
   return [smooth(clamp((elevation-25)/145)),v.z]
  }
  const [over,reach]=lerp(rhythm(a),rhythm(b),t)
  const manual=(control[side+'Shoulder']||[0,0,0]).map((v,k)=>clamp(v,-properties.Shoulder[k],properties.Shoulder[k]))
  const extra=clamp((Math.abs(manual[0])+Math.abs(manual[2]))/145)
  const rise=clamp(Math.max(over,extra,lift))
  const clavQ=orient(side+'Clavicle',chest.clone().multiply(rot(0,-s*(8*reach-4*clamp(manual[0]/90,-1,1)),s*(14*rise+3*lift))))
  const shoulder=at(clav,clavQ,s*.154,-.024,-.060)
  const weight=mix(+!!a.hands[i],+!!b.hands[i],t)
  if(weight&&!a.forearm){
   // Scapular excursion: swing the clavicle about its medial end only as reach runs out.
   const target=V(...lerp(a.hands[i]||b.hands[i],b.hands[i]||a.hands[i],t).slice(0,3))
   const axis=shoulder.clone().sub(clav).cross(target.clone().sub(clav)).normalize()
   let angle=0
   for(let it=0;it<4;it++){
    const delta=shoulder.distanceTo(target)-.559
    if(delta<=0)break
    const turn=Math.min(.468-angle,delta*6.12*weight)
    const q=Q().setFromAxisAngle(axis,turn)
    clavQ.premultiply(q);shoulder.sub(clav).applyQuaternion(q).add(clav);angle+=turn
   }
  }
  add('Clavicle','Thorax',clav,clavQ)
  const blade=clavQ.clone().multiply(rot(-6*reach,-s*reach*11,s*rise*28))
  add('Scapula','Clavicle',at(clav,clavQ,s*.082,-.056,-.12),blade)
  const arm=p=>{
   const [f,r,bend,tw=0,w=0]=p.arms[i]
   return [rot(-f,0,s*r).multiply(rot(0,s*tw)),rot(-Math.min(bend,prof[2])),rot(w)]
  }
  let qa=chest.clone().multiply(qMix(p=>arm(p)[0])),qb=qa.clone().multiply(qMix(p=>arm(p)[1]))
  let elbow=at(shoulder,qa,0,-lengths.arm,0),wrist=at(elbow,qb,0,-lengths.forearm,0)
  let qh=qb.clone().multiply(qMix(p=>arm(p)[2]))
  rolls[side+'Wrist']=0
  const ha=a.hands[i],hb=b.hands[i]
  const amt=mix(+!!ha,+!!hb,t)
  if(amt>0&&amt<1){
   // Blend from a fixed endpoint, avoiding ambiguous rotating target directions.
   const end=ha?a:b,full=evaluate(end,end,0,{profile:opt.profile,solver:opt.solver}),anchor=full.nodes
   rolls[side+'Wrist']=amt*full.rolls[side+'Wrist']
   const free=ha?b:a
   const coordinates=arm(free)
   qa=spine(free,.81).multiply(coordinates[0])
   qb=qa.clone().multiply(coordinates[1])
   qh=qb.clone().multiply(coordinates[2])
   const unedge=rot(-(end.edge||0))
   const to=k=>unedge.clone().multiply(anchor[side+k].q)
   qa.slerp(to('Shoulder'),amt);qb.slerp(to('Elbow'),amt);qh.slerp(to('Wrist'),end.board?amt:smooth(clamp(amt/.79)))
   if(end.board){
    // Clear the knee on the chosen edge before closing the grip.
    const heel=end.hands[i][2]<0,u=Math.sin(Math.PI*amt)
    const sweep=rot((heel?-87:-65)*u,0,s*(heel?0:15)*u)
    qa.premultiply(sweep)
    const rollAway=heel?rot(-30*u,0,s*15*u).multiply(sweep):sweep
    qb.premultiply(rollAway);qh.premultiply(rollAway)
   }else{
    // Stage the palm before loading it. Arc the entire arm upward on approach
    // and release, while preserving elbow flexion and both segment lengths.
    const arc=rot(-27*amt*amt*(1-amt))
    qa.premultiply(arc);qb.premultiply(arc)
   }
   elbow=at(shoulder,qa,0,-lengths.arm,0);wrist=at(elbow,qb,0,-lengths.forearm,0)
  }else if(amt){
   const values=lerp(ha||hb,hb||ha,t),aim=V(...values.slice(0,3))
   if(a.forearm&&b.forearm){
    const dz=Math.sqrt(Math.max(0,lengths.arm**2-(shoulder.y-.042)**2))
    aim.set(shoulder.x,.024,shoulder.z+dz+Math.sqrt(lengths.forearm**2-.018**2))
    values.splice(0,3,...aim.toArray())
   }
   const solver=opt.solver||contactSolver,target=solver.target(values,a.board)
   const [e,w]=chain(shoulder,aim,(a.forearm||a.wall)?V(0,-1,0):a.board?V(...(a.guide||[.64,-.36,-.95])).multiply(V(s,1,1)):V(s*.24,-.18,-1),lengths.arm,lengths.forearm,prof[2])
   const {arm:roll,hand,twistDeg,limit}=solver.solve(s,e,w,target)
   rolls[side+'Wrist']=twistDeg
   qa=unit(down,e.clone().sub(shoulder));qb=roll;qh=hand
   elbow=e;wrist=w
   const {position,...frame}=target
   contacts.push({joint:side+'Wrist',goal:position,...frame,twistDeg,limit})
  }
  add('Shoulder','Clavicle',shoulder,qa);add('Elbow','Shoulder',elbow,qb);add('Wrist','Elbow',wrist,qh)
  add('Hand','Wrist',at(wrist,qh,0,-lengths.hand,0),qh)
  Object.assign(digitAngles,buildDigits(side,s,nodes,add,rot,at,opt,a.board?0:amt,a.board?amt:0))
 })
 const world=v=>v.applyQuaternion(global).addScaledVector(Y,air)
 for(const n of Object.values(nodes)){world(n.p);n.q.premultiply(global)}
 const edits=opt.edits||{}
 for(const [key,n] of Object.entries(nodes)){
  if(!edits[key]||digitKey(key)||autoBone(key)||['Pelvis','Lumbar','Thorax','Clavicle','Cervical','Head'].includes(suffix(key)))continue
  const v=edits[key].map((x,i)=>clamp(x,-limits(key)[i],limits(key)[i]))
  if(key.endsWith('Knee')||key.endsWith('Elbow')){
   const isK=key.endsWith('Knee'),u=n.p.clone().sub(nodes[n.parent].p).normalize(),d=down.clone().applyQuaternion(n.q)
   const axis=u.clone().cross(d),angle=u.angleTo(d)/rad
   if(axis.lengthSq()<1e-8)axis.copy(X).multiplyScalar(isK?1:-1)
   const change=clamp(angle+v[0],0,isK?prof[1]:prof[2])-angle
   apply(Q().setFromAxisAngle(axis.normalize(),change*rad))
   if(isK&&v[1])apply(Q().setFromAxisAngle(d,v[1]*rad*clamp((angle+change)/72)))
   if(!isK&&v[1]){
    const wrist=key.replace('Elbow','Wrist')
    apply(Q().setFromAxisAngle(nodes[wrist].p.clone().sub(n.p).normalize(),v[1]*rad))
    rolls[wrist]+=v[1]
   }
  }else if(key.endsWith('Toe')){
   const side=key.slice(0,-3)
   for(const [name] of toes){
    const joint=nodes[side+name+'MTP']
    const q=joint.q.clone().multiply(rot(v[0])).multiply(joint.q.clone().invert())
    for(const k of joints(name)){
     const part=nodes[side+name+k]
     if(part!==joint)part.p.sub(joint.p).applyQuaternion(q).add(joint.p)
     part.q.premultiply(q)
    }
   }
   n.q.multiply(rot(v[0]))
  }else apply(n.q.clone().multiply(rot(...v)).multiply(n.q.clone().invert()))
  function apply(delta){
   for(const [id,node] of Object.entries(nodes)){
    let k=id;while(k&&k!==key)k=nodes[k].parent
    if(k){if(node!==n)node.p.sub(n.p).applyQuaternion(delta).add(n.p);node.q.premultiply(delta)}
   }
  }
 }
 for(const c of contacts){world(c.goal);c.error=nodes[c.joint].p.distanceTo(c.goal)
  if(c.normal){
   world(c.point);c.normal.applyQuaternion(global);c.distal.applyQuaternion(global)
   c.result=(opt.solver||contactSolver).measure(c,nodes)
   c.digits=(opt.solver||contactSolver).digits(c,nodes,digits)
  }
 }
 const blocked=[]
 for(const side of sides){
  if(!Object.keys(edits).some(k=>digitKey(k)&&k.startsWith(side)))continue
  if(clearance(nodes,side).minimum<0){
   const next=Object.fromEntries(Object.entries(edits).filter(([k])=>!digitKey(k)||!k.startsWith(side)))
   const safe=evaluate(a,b,t,{...opt,edits:next})
   safe.blocked.push(side)
   return safe
  }
 }
 const grasps={}
 for(const side of sides){
  const g=opt.hands?.[side]
  const grasp=(opt.solver||contactSolver).grasp(side,g,nodes,digits)
  if(grasp)grasps[side]=grasp
 }
 const state={nodes,grasps,blocked,digitAngles,rolls,contacts,correction:opt.correct===false?0:prof[0],board:a.board,air,edge}
 // One bounded root compensation for sideways single-foot balance. Re-solve both legs.
 if(!opt.rootOffset&&!opt.unbalanced&&(a.balance||b.balance)){
  const target=nodes[(a.balance||b.balance)+'Ankle'].p,com=center(nodes)
  const w=mix(+!!a.balance,+!!b.balance,t),shift=clamp((target.x-com.x)*1.1,-.135,.135)*w
  const forward=clamp((target.z+.062-com.z)*1.1,-.16,.16)*w
  const reach=Math.hypot(pelvis.x+shift-target.x+((a.balance||b.balance)==='Left'?.094:-.094),pelvis.z+forward-target.z)
  const drop=clamp(pelvis.y-target.y-Math.sqrt(Math.max(0,.874**2-reach**2)),0,.055)
  return evaluate(a,b,t,{...opt,rootOffset:[shift,-drop*w,forward]})
 }
 // Reject an edited distal chain that newly pushes a planted pad through its support.
 const editedFeet=Object.keys(edits).filter(k=>footKey(k)||k.endsWith('Ankle'))
 if(editedFeet.length){
  const plane=Y.clone().applyQuaternion(global)
  const excluded=Object.fromEntries(Object.entries(edits).filter(([k])=>!editedFeet.includes(k)))
  for(const side of sides){
   const k=side+'Ankle'
   if(!editedFeet.some(key=>key.startsWith(side)))continue
   const level=air*plane.y
   const gap=(name,r)=>nodes[side+name].p.dot(plane)-r-level
   if(gap('Heel',.048)<-.004||gap('Forefoot',.027)<-.004||toes.some(([toe,,,,r])=>joints(toe).some(id=>gap(toe+id,r)<-.004))){
    const safe=evaluate(a,b,t,{...opt,edits:excluded})
    safe.blocked.push(side+' sole')
    return safe
   }
  }
 }
 const seat=mix(a.seat||0,b.seat||0,t)
 state.support=inspect(state,{seat,wall:a.wall??b.wall})
 state.support.seatZ=mix(a.seatZ||0,b.seatZ||0,t)
 state.support.rootOffset=opt.rootOffset||[0,0,0]
 return state
}
export function sample(list,x,opt={}){
 const v=clamp(x)*(list.length-1),i=Math.min(list.length-2,Math.floor(v)),t=smooth(v-i)
 return {...evaluate(list[i],list[i+1],t,opt),a:list[i],b:list[i+1],t}
}
export const rest=evaluate(poses[0])
export function serialize(state,pose,list,profile){
 const local={},landmarks={}
 for(const [k,n] of Object.entries(state.nodes)){
  const p=state.nodes[n.parent],q=p?p.q.clone().invert():Q()
  local[k]={parent:n.parent,position:n.p.clone().sub(p?p.p:V()).applyQuaternion(q).toArray(),rotation:q.multiply(n.q).toArray(),editLimits:limits(k),digitBounds:digitKey(k)?ranges(k):undefined,anatomicalAngles:state.digitAngles[k]}
  landmarks[k]=n.p.toArray()
 }
 const i=list.indexOf(pose)
 return {schema:'MotionForge/HumanFoundation/3',id:pose.id,family:pose.family,profile:profile||pose.profile,bodyScale:1,space:'metres, +Y up, +Z forward, anatomical left +X. Quaternion XYZW',local,landmarks,support:state.support,grasps:state.grasps,blocked:state.blocked,contacts:state.contacts,movementEnvelope:profiles[profile||pose.profile].slice(0,3),entry:list[(i+list.length-1)%list.length]?.id,exit:list[(i+1)%list.length]?.id}
}
