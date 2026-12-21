import {build} from 'esbuild'
import fs from 'node:fs'
const code=fs.readFileSync('surface/alpine/inspect.mjs','utf8')
const test=code.slice(0,code.indexOf('const corners='))+`
const hits=[]
for(let x of [-6,6])for(let i=0;i<64;i++){
 const a=Math.PI*(i/32+1/8),u=x+2.94*Math.cos(a),v=12+2.94*Math.sin(a)
 const hit=new T.Raycaster(new T.Vector3(u,1000,v),new T.Vector3(0,-1,0)).intersectObjects(scene.children)[0]
 hits.push({x:u,z:v,y:hit.point.y})
}
const bottom=-16.18,deepest=Math.min(...hits.map(i=>i.y))
console.log(JSON.stringify({bottom,deepest,hits}))
if(deepest<bottom)throw Error('pier perimeter')
`
fs.writeFileSync('surface/alpine/foot.mjs',test)
