import * as T from 'three'
import {twoBone} from '../../../MotionForge/two-bone.mjs'
import {replay} from '../../MF-ALP-008/lab/src/ghost.js'
import {solve} from '../../MF-ALP-008/lab/src/kinematics.js'
import tape from '../../MF-ALP-008/lab/src/showcase.json' with {type:'json'}
const v=(...x)=>new T.Vector3(...x),up=v(0,0,1),pi=Math.PI
// x across, y downhill, z above board. Hip, spine direction, shoulder yaw,
// slope, left/right wrist offsets from shoulder, forward focus and leg spread.
// 06 uses estimates of torso and free glove from aligned Three.glb sections.
// Other tracks are authored guides measured in metres, not new reconstructions.
export const keys=[
 [2780,'Approach',[-.096,.032,.798],[.14,.13,.41],.66,-.01,[.18,.245,-.388],[.12,-.24,-.39],.35,.38],
 [2825,'Load',[-.183,.005,.593],[.249,.185,.291],.66,-.04,[.21,.175,-.43],[.056,-.354,-.341],.35,.49],
 [2843,'Extend',[-.048,.043,.887],[.06,.108,.445],.46,.017,[.116,.407,-.165],[.21,-.396,-.14],.44,.34],
 [2880,'Tuck',[-.15,.04,.628],[.228,.109,.36],.33,-.05,[.155,.25,-.418],[.044,-.5,.024],.61,.53],
 [2897,'Reach',[-.219,.052,.508],[.302,.092,.32],.238,-.099,[.078,-.033,-.536],[-.201,-.51,.09],.75,.61],
 [2944,'Weddle',[-.245,.045,.428],[.329,.069,.304],.16,-.082,[.015,-.174,-.55],[-.365,-.45,.113],.94,.68],
 [2993,'Release',[-.188,.026,.53],[.284,.098,.34],.24,-.07,[.132,.003,-.516],[-.165,-.512,.048],.71,.57],
 [3039,'Prepare',[-.079,.027,.788],[.135,.128,.414],.57,-.018,[.172,.431,-.18],[.177,-.417,-.206],.36,.435],
 [3060,'Absorb',[-.204,.011,.562],[.266,.169,.289],.69,-.039,[.23,.265,-.349],[.196,-.342,-.264],.39,.59],
 [3120,'Recover',[-.117,.027,.741],[.159,.143,.385],.62,.012,[.162,.259,-.396],[.131,-.275,-.352],.36,.42]
]
const track=replay(tape.lap)
export const start=keys[0][0],end=keys.at(-1)[0]
export const states=Array.from({length:end-start+1},(_,i)=>({...track.at(start+i)}))
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
export function sample(t,exit=0){
 const q=states[Math.round(T.MathUtils.clamp(t,start,end))-start]
 const g=exit&&t>exit?Math.min(q.grab,states[exit-start].grab*(1-smooth(t,exit,exit+36))):q.grab
 // Control timing compresses during entry and opens during release. The
 // held pose has a plateau, while translation, yaw and spin keep advancing.
 let k=0
 while(k<8&&t>keys[k+1][0])k++
 let u=(t-keys[k][0])/(keys[k+1][0]-keys[k][0])
 let phase=k+smooth(u,0,1)
 if(k===4)phase=4+smooth(t,2897,2916)
 if(k===5)phase=5+smooth(t,2970,2993)
 if(exit&&t>exit&&t<3039){
  const initial=sample(exit).phase
  phase=t<=exit+36?T.MathUtils.lerp(initial,6,smooth(t,exit,exit+36)):6+smooth(t,exit+36,3039)
 }
 k=Math.min(8,Math.floor(phase))
 return {q:{...q,grab:g},phase,k,u:phase-k}
}
export function guide({q,k,u}){
 const a=keys[k],b=keys[k+1],num=i=>T.MathUtils.lerp(a[i],b[i],u),mix=i=>v(...a[i]).lerp(v(...b[i]),u)
 const hold=q.grab
 const p={BoardRoot:v(0,0,0),Nose:v(0,.79,0),Tail:v(0,-.79,0),RailA:v(-.132,0,0),RailB:v(.132,0,0)}
 p.Pelvis=mix(2)
 const axis=mix(3).setLength(.455)
 p.Chest=p.Pelvis.clone().add(axis)
 p.Neck=p.Chest.clone().add(axis.clone().normalize().lerp(up,.55).setLength(.118))
 p.Head=p.Neck.clone().add(v(.018,.028,.15))
 p.Gaze=p.Head.clone().add(v(Math.sin(num(8)),Math.cos(num(8)),-.09-.16*hold).setLength(.28))
 for(const [name,s] of [['Left',1],['Right',-1]]){
  const front=s===1
  const hip=p[name+'Hip']=p.Pelvis.clone().add(v(-.035*s,.102*s,.014*s*hold))
  const ankle=p[name+'Ankle']=v(0,.27*s,.125)
  p[name+'Binding']=v(0,.27*s,.032)
  p[name+'Knee']=twoBone(hip,ankle,v(1,s*num(9),.08),.453,.438)
  const shoulder=p[name+'Shoulder']=p.Chest.clone().add(v(-s*Math.sin(num(4))*.2,s*Math.cos(num(4))*.2,s*num(5)-(front?.042*hold:0)))
  const reach=mix(front?6:7)
  if(front){
   const goal=v(.137,.152,.128).sub(shoulder).clampLength(.13,.586)
   reach.lerp(goal,smooth(hold,.14,.985))
  }
  const wrist=p[name+'Wrist']=shoulder.clone().add(reach.clampLength(.102,.581))
  const pole=front?v(-.66+1.44*hold,.8,-.49):v(-.6,.12,-.62-.14*hold)
  p[name+'Elbow']=twoBone(shoulder,wrist,pole,.312,.28)
 }
 return p
}
// Rotating the outer board frame never changes the canonical anchor coordinates.
export function frame(q){
 const p=solve({...q,yaw:0,height:q.height})
 const y=p.Nose.clone().sub(p.Tail).normalize(),x=p.RailB.clone().sub(p.RailA).normalize()
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))
}
