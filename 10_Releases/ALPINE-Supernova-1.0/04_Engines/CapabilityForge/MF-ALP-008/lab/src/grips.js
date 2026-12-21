import {attachment} from '../../../../MotionForge/attachments.mjs'
const catalogue={Weddle:['lead',.111],Indy:['trail',-.04]}
export function gripFor(q){
 const [role,offset]=catalogue[q.grabbing]||catalogue.Weddle
 return attachment(q.stance||'regular',role,'toe',.258,.54,offset,.027)
}
