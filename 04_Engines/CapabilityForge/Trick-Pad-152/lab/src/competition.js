import {crownPads,lengths} from './crown.js'
import {icePads} from './air.js'
// Course distance is the downhill coordinate, before grade and bend corrections.
export const paces={cruise:1.12,sport:1.21,expert:1.31}
const oldPads=[[0,20],[-4.5,143],[4.5,244],[-3.2,379],[2.6,493],[-3,595],[2,671]]
export const padWidth=3.4,padLength=5.6
export const extended=2115
export const pads=[[0,20],[-4,143],[-4,284],[-2,406],[0,495],[-3,610],[1,709],
 [4,748],[-2,865],[3,988],[-4,1100],[2,1198],[3,1226],[-2,1340],
 [-3,1455],[4,1570],[-3,1680],[3,1805],[-4,1922],[3,2023],[0,2100]]
const newPads={crown:crownPads,air:[...icePads,[2,2158]],park:[...pads.slice(0,-1),[2,2112]],basin:pads.filter(p=>p[1]<1890),kestrel:pads.filter(p=>p[1]<2010)}
export const padsFor=q=>q.revision>=8&&newPads[q.course]?newPads[q.course]:q.course==='air'?icePads:q.revision<4?oldPads:pads
export const extraGates=[[-4,481],[4,518],[0,557],[-4,589],[4,624],[-2,661],[2,688]].map(([x,s])=>({s,x,width:3.45}))
export function accelerate(q,notify){
 const pads=padsFor(q)
 q.boost=Math.max(0,q.boost-1/120)
 if(q.height>0||q.brake>.55)return
 for(let j=q.padIndex;j<pads.length;j++){
  const [x,s]=pads[j]
  if(q.s<s-padLength/2)return
  if(q.s>s+padLength/2){q.padIndex=j+1;continue}
  if(Math.abs(x-q.x)>padWidth/2)return
  q.boost=1.65;q.padIndex=j+1;q.hits++
  q.v=Math.min(q.revision>=5?48:39,q.v+6.25)
  notify('Boost',{index:j})
  return
 }
}
