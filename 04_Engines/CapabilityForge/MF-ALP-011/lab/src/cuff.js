import idData from './identity.json'
import {Vector3 as V,MathUtils} from 'three'
// Board frame from right forearm through the orange glove strap, in centimetres.
// Preserve the captured thumb and finger mesh together with the cuff. Only the
// upper sleeve can stretch. Original Tripo data remains available in Direct.
const stations={
 P09:[[57,46,12],[41,61,19],[75,35,1],[.77,-.51,-.38]],
 P10:[[-5,80,50],[-5,94,43],[-4,64,62],[0,-.82,.57]],
 P03:[[9,107,45],[12,117,30],[3,94,60],[-.19,-.66,.73]],
 P04:[[-1,95,43],[4,93,29],[-9,94,62],[-.38,.0,.93]],
 P05:[[-3,98,43],[3,95,29],[-15,97,59],[-.54,-.02,.84]],
 P06:[[-38,93,30],[-27,92,21],[-51,90,43],null],
 P07:[[-6,111,44],[2,109,30],[-17,110,60],[-.53,-.05,.85]],
 P08:[[9,99,72],[10,100,56],[7,96,89],[-.06,-.13,.99]],
 P01:[[20,89,46],[8,100,40],[30,74,50],[.62,-.65,.44]],
 G01:[[22,56,27],[6,70,33],[39,44,22],[.76,-.61,-.23]],
 G02:[[8,55,90],[10,68,72],[8,45,112],[-.04,-.49,.87]],
 P02:[[-24,61,54],[-12,76,44],[-33,49,62],[-.58,-.68,.45]]
}
const cm=v=>new V(...v).multiplyScalar(.01)
for(const [id,[w,e,f,d]] of Object.entries(stations)){
 const {right,pivot,scale}=idData[id],shift=new V(...right),center=new V(...pivot)
 const fit=v=>cm(v).sub(center).multiplyScalar(scale).add(center).add(shift)
 const origin=fit(w)
 stations[id]={origin,len:fit(f).distanceTo(origin),axis:origin.clone().sub(fit(e)).normalize(),original:fit(f).sub(origin).normalize(),direction:d?new V(...d).normalize():fit(f).sub(origin).normalize()}
}
export function install(id,g,index,influence){
 const marker=stations[id]
 if(!marker)return
 const v=new V(),pos=g.attributes.position
 const guard=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
  const k=4*i
  if(index[k]!==3&&index[k]!==2)continue
  v.fromBufferAttribute(pos,i).sub(marker.origin)
  const t=v.dot(marker.axis),r=v.addScaledVector(marker.axis,-t).length()
  if(r>.17||t<-.205)continue
  const amount=MathUtils.smoothstep(t,-.205,-.037)
  guard[i]=amount
  // Replace the least significant influence with rigid cuff support.
  const total=influence[k]+influence[k+1]+influence[k+2]
  for(let l=k;l<k+3;l++)influence[l]*=(1-amount)/total
  index[k+3]=13;influence[k+3]=amount
 }
 return guard
}
export function stabilize(id,node,mix,method,offset){
 const a=stations[id]
 if(!a)return
 const center=new V(),axis=new V()
 let length=0
 node.scale.setScalar(1)
 for(const [key,t] of Object.entries(mix)){
  const b=stations[key]
  length+=t*(b||a).len
  if(b){
   center.addScaledVector(b.origin,t);axis.addScaledVector(b.direction,t)
  }else{
   center.addScaledVector(a.origin,t).add(offset)
   axis.addScaledVector(a.direction,t)
  }
 }
 if(method==='cut'||(id==='P06'&&mix.P06===1)){node.quaternion.identity();node.position.set(0,0,0);return}
 const scale=MathUtils.clamp(length/a.len,.84,1.18)
 node.scale.setScalar(scale)
 node.quaternion.setFromUnitVectors(a.original,axis.normalize())
 node.position.copy(center).sub(a.origin.clone().multiplyScalar(scale).applyQuaternion(node.quaternion))
}
