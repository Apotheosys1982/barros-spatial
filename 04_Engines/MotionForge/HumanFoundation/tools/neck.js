import {renderer} from '../src/ink.js'
import {rest,evaluate,poses} from '../src/motion.js'
import {canvas} from '../src/export.js'
const ink=renderer()
window.neck=(mode,angle=0,id=0,edits={},span=.63,y=1.475)=>{
 const c=canvas(560,480)
 ink.draw(c.getContext('2d'),evaluate(poses[id],undefined,0,{edits}),mode,{span,ctr:rest.nodes.Head.p.clone().set(0,y,0),yaw:angle,tilt:0},560,480)
 return c.toDataURL()
}
window.measure=()=>{
 const {nodes}=rest
 ink.prepare(rest)
 const a=ink.skin.geo.attributes.position.array,widths=[]
 for(let y=1.36;y<=1.61;y+=.005){
  let w=0
  for(let i=0;i<a.length;i+=3)if(Math.abs(a[i+1]-y)<=.004)w=Math.max(w,Math.abs(a[i]))
  widths.push([Math.round(y*1000),Math.round(w*2000)])
 }
 return {landmarks:Object.fromEntries(Object.entries(nodes).slice(0,7).map(([k,n])=>[k,n.p.toArray()])),widths}
}
