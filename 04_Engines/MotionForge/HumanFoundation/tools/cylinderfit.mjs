import {evaluate,poses,gestures,stages,digits} from '../MotionForge.mjs'
const name='CylindricalGrip'
let seed=3;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(const [i,[d,,,,r]] of digits.entries()){
 let best=i===4?[7,54,50,-12]:i===0?[16,18,29,11,46]:gestures[name][i],low=1e9,out
 const initial=best.slice()
 for(let t=0;t<1800;t++){
  const a=best.map((v,j)=>t===0||(i&&j>2)?v:Math.max(0,Math.min((i?[90,105,78]:[56,70,70,42,70])[j],Math.round((v+(rand()-.5)*(1+39*(1-t/1800)))*10)/10)))
  gestures[name][i]=a
  let f=evaluate(poses[0],undefined,0,{hands:{Left:name}}),w=f.nodes.LeftWrist
  const points=stages(d).map(k=>{let p=f.nodes['Left'+d+k].p.clone().sub(w.p).applyQuaternion(w.q.clone().invert());return [-p.x*1000,-p.y*1000,p.z*1000]})
  let score=0,closest=Infinity
  for(let j=0;j<3;j++)for(let h=0;h<=12;h++){
   let u=h/12,[x,y]=points[j].map((v,k)=>v+(points[j+1][k]-v)*u)
   const gap=Math.hypot(x-41,y-99)-16-1000*r[j]*(1-.095*u)
   score+=Math.min(0,gap)**2*14
   closest=Math.min(gap,closest)
  }
  let [x,y,z]=points[3],terminal=Math.hypot(x-41,y-99)-16-905*r[2]
  score+=terminal**2*8+closest**2*7+Math.max(0,57-x)**2*.3+.012*a.reduce((s,v,j)=>s+(v-initial[j])**2,0)
  if(!i)score+=Math.max(0,y-90)**2+(z-14)**2*.14
  if(score<low){low=score;best=a;out=[points[3],terminal,closest]}
 }
 gestures[name][i]=best;console.log(d,best,out.flat().map(n=>n.toFixed(2)))
}
