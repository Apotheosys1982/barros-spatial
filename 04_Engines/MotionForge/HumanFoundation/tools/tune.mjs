import {digits,stages,poses,evaluate,V} from '../MotionForge.mjs'
for(const [name,d,z,lengths,r] of digits){
 const thumb=name==='Thumb',keys=stages(name)
 let best=1e9,res
 for(let a=-7;a<=9;a+=2)for(let b=-18;b<=24;b+=3)for(let g=-12;g<=24;g+=4){
  const edits=Object.fromEntries([a,b,g].map((v,i)=>['Left'+name+keys[i],[0,0,v]])),f=evaluate(poses[26],undefined,0,{edits}),c=f.contacts.find(c=>c.normal)
  const pts=keys.map(k=>{let v=f.nodes['Left'+name+k].p.clone().sub(c.point);return [1000*v.dot(c.normal),1000*v.dot(c.distal)]})
  const [x,y]=pts[3]
  let score=(x-25)**2*.2+(y-(thumb?-9:12+r[2]*1000))**2+.04*(a*a+b*b+g*g)
  for(let k=0;k<3;k++)for(let t=0;t<=1;t+=.125){
   const [u,v]=pts[k].map((w,j)=>w*(1-t)+pts[k+1][j]*t)
   score+=Math.max(0,1000*r[k]*.92-Math.hypot(Math.min(u,0),Math.max(0,-v,v-12)))**2*6
  }
  if(score<best){best=score;res=[[a,b,g],Math.round(x),Math.round(y)]}
 }
 console.log(name,res)
}
