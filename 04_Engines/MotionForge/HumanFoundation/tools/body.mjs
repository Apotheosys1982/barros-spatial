import {bundle} from './compile.mjs'
import fs from 'node:fs'
fs.writeFileSync('proof/test.mjs',await bundle('src/anatomy.js',true))
const {body}=await import('../proof/test.mjs')
import {poses,evaluate} from '../MotionForge.mjs'
const m=body();console.log(m.count,m.triangles,m.islands)
for(let p of poses){let f=evaluate(p),b=m.deform(f).boundingBox
 if(p===poses[0]||b.min.y<-.027||f.contacts.some(c=>c.error>.001))console.log(p.name,...[b.min.y,b.max.y,b.min.x,b.max.x,Math.max(...f.contacts.map(c=>c.error))].map(x=>x.toFixed(3)))}
