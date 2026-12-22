import {evaluate,poses,clearance,handStudy} from '../MotionForge.mjs'
for(const to of handStudy) {
 const from='OpenHand'
 let min=1,worst
 for(let i=0;i<=20;i++){
  const f=evaluate(poses[0],undefined,0,{hands:{Left:{from,to,mix:i/20}}})
  const a=clearance(f.nodes,'Left')
  if(a.minimum<min){min=a.minimum;worst=[i,a.pair]}
  if(i===20)console.log(to,Math.round(a.minimum*10000)/10,Math.round(min*10000)/10,worst)
 }
}
