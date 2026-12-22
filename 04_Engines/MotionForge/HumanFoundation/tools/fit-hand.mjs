import {evaluate,poses,clearance,gestures,stages,digits} from '../MotionForge.mjs'
let seed=14;const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
for(let [to,aim,guess] of [['ClosedFist',[69,80,6],[32,19,19,12,56]],['PinchGrip',[61,106,31],[17,21,30,22,40]],['SnowboardEdgeGrip',[44,94,36],[28,16,12,25,6]],['CylindricalGrip',[61,88,17],[25,22,19,9,45]]]){
 let low=1e9,best
 function rate(a){
  gestures[to][0]=a
  let score=0,out
  for(let mix of [1,.94,.84,.72,.6,.46]){
   const f=evaluate(poses[0],undefined,0,{hands:{Left:{from:'OpenHand',to,mix}}}),w=f.nodes.LeftWrist
   const gap=clearance(f.nodes,'Left').minimum*1000
   score+=Math.max(0,.12-gap)**2*700
   if(mix!==1)continue
   const point=k=>{let p=f.nodes['Left'+k].p.clone().sub(w.p).applyQuaternion(w.q.clone().invert());return [-p.x*1000,-p.y*1000,p.z*1000]}
   const v=point('ThumbTip'),tip=point('IndexTip'),pinch=Math.hypot(...tip.map((x,i)=>x-v[i]))
   const dist=aim.reduce((s,x,i)=>s+(v[i]-x)**2,0)
   score+=dist*.2
   if(to==='PinchGrip')score+=30*(pinch-16.8)**2
   if(to==='ClosedFist')score+=Math.max(0,point('ThumbMCP')[0]-38)**2
   if(to==='SnowboardEdgeGrip')score+=30*(v[1]-94)**2
   if(to==='CylindricalGrip'){
    let points=['ThumbCMC','ThumbMCP','ThumbIP','ThumbTip'].map(point)
    points.forEach(([x,y],i)=>score+=2*(Math.hypot(x-40,y-102)-[36,30,27,25][i])**2)
   }
   out={v:v.map(x=>x.toFixed(1)),pinch:pinch.toFixed(2),gap:gap.toFixed(2)}
  }
  if(score<low){best={a,out};low=score}
 }
 rate(guess)
 for(let i=0;i<1400;i++){
  let b=best.a.map((v,j)=>Math.max(0,Math.min([55,60,65,41,70][j],Math.round((v+(rand()-.5)*Math.max(1,36*(1-i/1400)))*10)/10)))
  rate(b)
 }
 console.log(to,JSON.stringify(best))
}
