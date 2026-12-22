import {poses,path,sample,evaluate} from '../MotionForge.mjs'
for(const j of [0,8,26,34,38]){
 const p=poses[j],seq=path(p.family,p)
 for(let i=0;i<seq.length-1;i++){
  let y=0,k='',angle=0,w=0,e=0
  for(let x=0;x<=24;x++){
   const s=sample(seq,(i+x/24)/(seq.length-1))
   for(let [key,n] of Object.entries(s.nodes)){
    if(n.p.y<y){y=n.p.y;k=key}
    e=Math.max(e,Math.abs(n.p.x))
    if(key.endsWith('Elbow')||key.endsWith('Knee'))angle=Math.max(angle,s.nodes[n.parent].q.angleTo(n.q))
   }
   for(let c of s.contacts)w=Math.max(w,c.error)
  }
  if(y<-.003||w>.001||angle>2.7)console.log(seq[i].name,seq[i+1].name,y.toFixed(3),k,w.toFixed(3),Math.round(angle*57))
 }
}
