import {poses,evaluate,V} from '../MotionForge.mjs'
const {body}=await import('../proof/test.mjs')
const m=body()
for(let i of [44,26,28]){
 let state=evaluate(poses[i]),c=state.contacts.find(c=>c.normal),pos=m.deform(state).attributes.position
 let r={},n=0,extent=0,tip={}
 for(let [k,z] of m.cuffs[c.joint]){
  const region=m.keys[m.region[k]]||'Palm',v=V().fromBufferAttribute(pos,k).sub(c.point),d=v.dot(c.normal),y=v.dot(c.distal)
  const x=r[region]??=[-1,-1,1]
  x[0]=Math.max(x[0],d);x[1]=Math.max(x[1],y);x[2]=Math.min(x[2],y)
  if(i!==44&&d>.0001&&y>0&&y<.012){n++;extent=Math.max(extent,d)}
 }
 for(let [k,j] of Object.entries(state.nodes))if(k.startsWith(c.joint.slice(0,-5))&&k.endsWith('Tip')){
  const v=j.p.clone().sub(c.point);tip[k]=[v.dot(c.normal),v.dot(c.distal)].map(x=>Math.round(x*1000))
 }
 console.log(i,n,extent,Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.map(x=>Math.round(x*10000)/10)])),tip)
}
