// Course distance is the downhill coordinate, before grade and bend corrections.
export const paces={cruise:1.12,sport:1.21,expert:1.31}
export const pads=[[0,20],[-4.5,143],[4.5,244],[-3.2,379],[2.6,493],[-3,595],[2,671]]
export const padWidth=3.4,padLength=5.6
export const extended=705
export const extraGates=[[-4,481],[4,518],[0,557],[-4,589],[4,624],[-2,661],[2,688]].map(([x,s])=>({s,x,width:3.45}))
export function accelerate(q,notify){
 q.boost=Math.max(0,q.boost-1/120)
 if(q.height>0||q.brake>.55)return
 for(let j=q.padIndex;j<pads.length;j++){
  const [x,s]=pads[j]
  if(q.s<s-padLength/2)return
  if(q.s>s+padLength/2){q.padIndex=j+1;continue}
  if(Math.abs(x-q.x)>padWidth/2)return
  q.boost=1.65;q.padIndex=j+1;q.hits++
  q.v=Math.min(39,q.v+6.25)
  notify('Boost',{index:j})
  return
 }
}
