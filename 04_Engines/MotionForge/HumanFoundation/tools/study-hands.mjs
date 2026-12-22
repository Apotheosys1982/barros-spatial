import {evaluate,poses,handStudy,stages,digits} from '../MotionForge.mjs'
for(const name of handStudy){
 const f=evaluate(poses[0],undefined,0,{hands:{Left:name}}),w=f.nodes.LeftWrist
 console.log(name)
 for(let [d] of digits){
  const v=stages(d).map(k=>f.nodes['Left'+d+k].p.clone().sub(w.p).applyQuaternion(w.q.clone().invert()).multiplyScalar(-1000).toArray().map(x=>Math.round(x)).join(','))
  console.log(d,v.slice(1).join(' / '))
 }
}
