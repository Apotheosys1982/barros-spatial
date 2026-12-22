import {poses,sample,path} from '../MotionForge.mjs'
for(let i of [26,27,28,29,34,44,47]){
 let l=path(poses[i].family,poses[i])
 if(!l.some(x=>x.id===poses[i].id))l=[poses[34],poses[i],poses[34]]
 let max=0,key,min=2,idx
 for(let j=0;j<=600;j++){
  let f=sample(l,j/600)
  for(let side of ['Left','Right']){
   let [e,w,h]=['Elbow','Wrist','Hand'].map(k=>f.nodes[side+k].p)
   let b=w.clone().sub(e).angleTo(h.clone().sub(w))*180/Math.PI
   if(b>max){max=b;key=[j,f.a.name]}
   if(h.y<min){min=h.y;idx=j}
  }
 }
 console.log(i,max,key,min,idx)
}
