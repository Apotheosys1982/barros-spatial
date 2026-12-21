import {makeTube,bore,shell} from '../src/tube.js'
import * as T from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='../../09_Verification/worldforge/FG-RES-003/'
fs.mkdirSync(out,{recursive:true})
const tube=makeTube(new T.Scene(),{pool:{deck:.075}})
const {curve:c,group}=tube
const points=c.getSpacedPoints(1000),maxBend=Math.max(...points.slice(2).map((p,i)=>p.clone().sub(points[i+1]).angleTo(points[i+1].clone().sub(points[i]))*1000/c.getLength()))
assert(maxBend*shell<1)
assert(points.slice(1).every((p,i)=>p.y<points[i].y))
assert(points.every((p,i)=>points.slice(i+210).every(q=>p.distanceTo(q)>2*shell)))
for(const name of ['Seaglass outer shell','Luminous molded bore']){
 const {position,normal,uv}=group.getObjectByName(name).geometry.attributes
 for(let i=0;i<=192;i++){
 const p=new T.Vector3().fromBufferAttribute(position,i*45),q=new T.Vector3().fromBufferAttribute(position,i*45+44)
 assert(p.distanceTo(q)<.00001)
 const n=new T.Vector3().fromBufferAttribute(normal,i*45)
 assert(Math.abs(n.dot(p.sub(c.getPointAt(i/192)))-(name.startsWith('Sea')?shell:-bore))<.00001)
 assert.equal(uv.getY(i*45+44),1)
 }}
const a=c.getPointAt(1),v=c.getTangentAt(1).multiplyScalar(7),g=9.81,t=(v.y+Math.sqrt(v.y**2+2*g*(a.y+.11)))/g
const arc=Array.from({length:51},(_,i)=>a.clone().addScaledVector(v,i*t/50).addScaledVector(new T.Vector3(0,-1,0),.5*g*(i*t/50)**2))
const end=arc.at(-1)
assert(Math.abs(end.x)<4&&end.z< -6.4&&end.z> -13.9)
const info={length:c.getLength(),controls:c.points.map(p=>p.toArray()),bore,shell,maxBend,minBendRadius:1/maxBend,exampleFlight:{speed:7,g,impact:end},checks:['monotone descent','wall clearance','seam','normals','UV','nonadjacent rings','example impact']}
fs.writeFileSync(out+'tube.json',JSON.stringify(info,null,2))
const plan=p=>[275+p.x*36,60-p.z*36],elevation=p=>[580+(-p.z-2)*42,380-p.y*42]
function line(samples,project,color,w){return '<polyline fill="none" stroke="'+color+'" stroke-width="'+w+'" points="'+samples.map(p=>project(p).join(',')).join(' ')+'"/>'}
fs.writeFileSync(out+'tube.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="620"><rect width="100%" height="100%" fill="#fcf5e0"/><g font-family="sans-serif" font-size="20"><text x="60" y="40">Plan • pool and roof edge</text><text x="560" y="40">Elevation • 7 m/s example launch</text><rect x="117" y="276" width="316" height="299" fill="#a3deea"/><rect x="22" y="65" width="396" height="90" fill="#c4ccbc"/>${[plan,elevation].map((fn,i)=>line(points,fn,'#227972',(i?84:72)*shell)+line(points,fn,'#ffefda',3)+line(arc,fn,'#fa8025',4)).join('')}<circle cx="696" cy="501" r="88" fill="#275549"/><circle cx="696" cy="501" r="82" fill="#91d8cd"/><circle cx="696" cy="501" r="30" fill="#dd8131"/><text x="800" y="485">1.632 m bore</text><text x="800" y="515">60 mm shell</text><text x="800" y="545">0.30 m rider radius</text></g></svg>`)
console.log(info);tube.dispose()
