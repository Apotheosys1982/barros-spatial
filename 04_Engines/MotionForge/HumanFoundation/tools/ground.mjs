import {sample,path,poses,clearance} from '../MotionForge.mjs'
for(const n of [34,47,26,27,28,29]){
 let l=path(poses[n].family,poses[n]),min=10,d=10,worst,m
 for(let j=0;j<=640;j++){
  let s=sample(l,j/640)
  for(const k in s.nodes)if(k.endsWith('Tip')&&s.nodes[k].p.y<min){min=s.nodes[k].p.y;worst=[j,s.a.name,s.b.name,s.t,k,s.nodes[k.slice(0,k.startsWith('Left')?4:5)+'Wrist'].p.y]}
  for(let side of ['Left','Right']){
   let r=clearance(s.nodes,side)
   if(r.minimum<d){d=r.minimum;m=[j,s.a.name,s.b.name,s.t,r.pair]}
  }
 }
 console.log(n,min,worst,d,m)
}
