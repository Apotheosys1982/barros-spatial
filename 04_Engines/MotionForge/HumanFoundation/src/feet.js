// Foot frame follows the ankle. +Z points forward. Medial is -side * X.
import {Vector3 as V, Quaternion as Q} from 'three'
export const toes=[
 ['Hallux',-.036,.141,[.031,.023],.013],
 ['SecondToe',-.010,.144,[.024,.015,.012],.010],
 ['ThirdToe',.0115,.141,[.022,.014,.011],.0091],
 ['FourthToe',.031,.136,[.020,.012,.010],.0084],
 ['FifthToe',.0485,.127,[.0175,.011,.009],.0079]
]
export const joints=n=>n==='Hallux'?['MTP','IP','Tip']:['MTP','PIP','DIP','Tip']
export const footKey=k=>/(Hallux|Toe|Heel|Midfoot|Forefoot)/.test(k)
export const autoBone=k=>/Scapula|Ribs|LowerLumbar|UpperThorax|UpperCervical|Heel|Tip$/.test(k)
export const footLimits=k=>autoBone(k)?[0,0,0]:k.endsWith('MTP')?[66,3,0]:/IP$/.test(k)?[55,0,0]:k.endsWith('Midfoot')?[12,6,10]:k.endsWith('Forefoot')?[15,6,9]:[55,0,0]
const rad=Math.PI/180
// Height of the lowest anatomical sole sample above a horizontal ankle plane.
export function sole(q,flex){
 let low=Infinity
 for(const [x,y,z,h] of [[0,-.035,-.015,.048],[0,-.058,.12,.025],[.042,-.057,.12,.021],[-.042,-.057,.12,.021]]){
  low=Math.min(low,new V(x,y,z).applyQuaternion(q).y-h)
 }
 for(const [,x,z,lengths,r] of toes){
  const root=new V(x,-.082+r,z).applyQuaternion(q)
  const dir=new V(0,0,1).applyAxisAngle(new V(1,0,0),flex*rad).applyQuaternion(q)
  low=Math.min(low,root.y-r,root.y+dir.y*lengths.reduce((a,b)=>a+b,0)-r*.91)
 }
 return -low
}
export function appendFoot(s,side,add,footQ,ankle,at,rot,flex){
 const heel=add('Heel','Ankle',at(ankle,footQ,0,-.034,-.022),footQ)
 const mid=add('Midfoot','Ankle',at(ankle,footQ,0,-.032,.044),footQ)
 const front=add('Forefoot','Midfoot',at(mid,footQ,0,-.024,.074),footQ)
 // Preserve C03's virtual Toe pivot as a separate collective flexor.
 add('Toe','Ankle',at(ankle,footQ,0,-.044,.159),footQ)
 for(const [name,x,z,lengths,r] of toes){
  let p=at(front,footQ,s*x,-.026+r,z-.118),parent='Forefoot'
  const q=footQ.clone().multiply(rot(flex))
  for(const [j,stage] of joints(name).entries()){
   const id=name+stage
   add(id,parent,p,q);parent=id
   if(j<lengths.length)p=at(p,q,0,0,lengths[j])
  }
 }
}
