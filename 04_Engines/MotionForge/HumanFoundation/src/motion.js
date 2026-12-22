import {digitKey,ranges,buildDigits,clearance,digits} from './digits.js'
export * from './digits.js'
import {contactSolver} from './contact.js'
export * from './contact.js'
import * as T from 'three'
import {twoBone} from '../../two-bone.mjs'
import {poses,profiles,path} from './poses.js'
export * from './poses.js'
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
const properties={Pelvis:[32,56,32],Lumbar:[28,23,25],Thorax:[35,44,28],Cervical:[28,36,23],Head:[39,65,27],Hip:[78,48,46],Knee:[149,0,0],Ankle:[40,24,20],Clavicle:[12,21,21],Shoulder:[105,73,103],Elbow:[146,85,0],Wrist:[26,0,70],Hand:[8,0,8],Toe:[30,0,0]}
const suffix=k=>k.replace(/^(Left|Right)/,'')
export const limits=key=>digitKey(key)?ranges(key).map(([lo,hi])=>Math.max(-lo,hi)):properties[suffix(key)]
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
 const pelvis=put('Pelvis',null,V(...lerp(a.root,b.root,t)),qMix(p=>spine(p,0)))
 rel('Lumbar','Pelvis',[0,.157,-.016],qMix(p=>spine(p,.36)))
 rel('Thorax','Lumbar',[0,.177,.016],qMix(p=>spine(p,.81)))
 rel('Cervical','Thorax',[0,.184,-.024],qMix(p=>spine(p,1,true)))
 rel('Head','Cervical',[0,.143,.04],qMix(p=>spine(p,1,true)))
 const chest=nodes.Thorax.q
 sides.forEach((side,i)=>{
  const s=i?-1:1,add=(k,parent,p,q)=>put(side+k,k==='Hip'||k==='Clavicle'?parent:side+parent,p,q)
  const hip=at(pelvis,nodes.Pelvis.q,s*.094,0,0)
  const foot=p=>V(...p.feet[i].slice(0,3)),goal=foot(a).lerp(foot(b),t)
  const footQ=qMix(p=>rot(...p.feet[i].slice(3)))
  // Roll over the ball of the foot while changing between sole and instep supports.
  goal.y=Math.max(goal.y,-V(0,-.053,.131).applyQuaternion(footQ).y+.029,-V(0,-.053,.177).applyQuaternion(footQ).y+.018)
  const pole=V(...lerp(a.poles[i],b.poles[i],t))
  const [knee,ankle]=chain(hip,goal,pole,lengths.thigh,lengths.shin,prof[1])
  const upper=unit(down,knee.clone().sub(hip)),lower=unit(down,ankle.clone().sub(knee))
  add('Hip','Pelvis',hip,upper);add('Knee','Hip',knee,lower);add('Ankle','Knee',ankle,footQ)
  add('Toe','Ankle',at(ankle,footQ,0,-.044,.159),footQ)
  contacts.push({joint:side+'Ankle',goal,kind:a.board?'binding':goal.y<=.084?'plant':'target'})
  const lift=mix(a.clav,b.clav,t)
  const clav=at(nodes.Thorax.p,chest,s*.032,.127,.059)
  const clavQ=chest.clone().multiply(rot(0,0,s*lift*19))
  const shoulder=at(clav,clavQ,s*.154,-.024,-.060)
  const weight=mix(+!!a.hands[i],+!!b.hands[i],t)
  if(weight){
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
   if(!end.board){
    // Stage the palm before loading it. Arc the entire arm upward on approach
    // and release, while preserving elbow flexion and both segment lengths.
    const arc=rot(-27*amt*amt*(1-amt))
    qa.premultiply(arc);qb.premultiply(arc)
   }
   elbow=at(shoulder,qa,0,-lengths.arm,0);wrist=at(elbow,qb,0,-lengths.forearm,0)
  }else if(amt){
   const values=lerp(ha||hb,hb||ha,t),aim=V(...values.slice(0,3))
   const solver=opt.solver||contactSolver,target=solver.target(values,a.board)
   const [e,w]=chain(shoulder,aim,a.board?V(s*.64,-.36,-.95):V(s*.24,-.18,-1),lengths.arm,lengths.forearm,prof[2])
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
  if(!edits[key]||digitKey(key))continue
  const v=edits[key].map((x,i)=>clamp(x,-limits(key)[i],limits(key)[i]))
  if(key.endsWith('Knee')||key.endsWith('Elbow')){
   const isK=key.endsWith('Knee'),u=n.p.clone().sub(nodes[n.parent].p).normalize(),d=down.clone().applyQuaternion(n.q)
   const axis=u.clone().cross(d),angle=u.angleTo(d)/rad
   if(axis.lengthSq()<1e-8)axis.copy(X).multiplyScalar(isK?1:-1)
   const change=clamp(angle+v[0],0,isK?prof[1]:prof[2])-angle
   apply(Q().setFromAxisAngle(axis.normalize(),change*rad))
   if(!isK&&v[1]){
    const wrist=key.replace('Elbow','Wrist')
    apply(Q().setFromAxisAngle(nodes[wrist].p.clone().sub(n.p).normalize(),v[1]*rad))
    rolls[wrist]+=v[1]
   }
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
 return {nodes,grasps,blocked,digitAngles,rolls,contacts,correction:opt.correct===false?0:prof[0],board:a.board,air,edge}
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
 return {schema:'MotionForge/HumanFoundation/2',id:pose.id,family:pose.family,profile:profile||pose.profile,bodyScale:1,space:'metres, +Y up, +Z forward, anatomical left +X. Quaternion XYZW',local,landmarks,grasps:state.grasps,blocked:state.blocked,contacts:state.contacts,movementEnvelope:profiles[profile||pose.profile].slice(0,3),entry:list[(i+list.length-1)%list.length]?.id,exit:list[(i+1)%list.length]?.id}
}
