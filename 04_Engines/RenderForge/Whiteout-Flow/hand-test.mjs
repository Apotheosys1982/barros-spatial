import * as T from 'three'
import {register} from './motion/landmarks.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const geo=new T.PlaneGeometry(1,1,68,64)
register(geo)
const {uv,curled}=geo.attributes
const xyz=Array.from({length:uv.count},()=>new T.Vector2()),dst=new T.Vector2()
let min=Infinity
const a=new T.Vector2(),b=new T.Vector2()
for(let i=0;i<=100;i++){
 xyz.forEach((v,j)=>v.fromBufferAttribute(uv,j).lerp(dst.fromBufferAttribute(curled,j),i/100))
 for(let j=0;j<geo.index.count;j+=3){
  const v=xyz[geo.index.getX(j)]
  const area=a.subVectors(xyz[geo.index.getX(j+1)],v).cross(b.subVectors(xyz[geo.index.getX(j+2)],v))*68*64
  min=Math.min(area,min)
 }
}
assert(min>.1)
const glsl=fs.readFileSync('motion/palm.js','utf8')
assert(glsl.includes('startUV=uv;endUV=curled;'))
assert(glsl.includes('startUV.x,.005,.998))/3.,startUV.y'))
assert(glsl.includes('endUV.x,.005,.998))/3.,endUV.y'))
console.log(JSON.stringify({orientation:'source',triangles:geo.index.count/3,steps:101,minSignedAreaRatio:min}))
