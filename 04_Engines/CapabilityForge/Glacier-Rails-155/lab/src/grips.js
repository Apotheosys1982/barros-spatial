import {attachment} from '../../../../MotionForge/attachments.mjs'
import targets from './heel-targets.json'
const catalogue={Weddle:['lead',.111],Indy:['trail',-.04],Melon:['lead',0,'M'],Stalefish:['trail',0,'S']}
export function gripFor(q){
 const [role,offset,key]=catalogue[q.grabbing]||catalogue.Weddle
 if(key){
  const pose=targets[key+(q.athlete==='female'?'02':'01')]
  const g=attachment(q.stance||'regular',role,'heel',.258,.54,-pose.grip[2],.027)
  g.free=pose.hand
  return g
 }
 return attachment(q.stance||'regular',role,'toe',.258,.54,offset,.027)
}
