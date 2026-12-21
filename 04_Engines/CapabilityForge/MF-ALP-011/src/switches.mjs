// Run actual Three skin + morph path. Texture decoding is unnecessary for positions.
import {build} from 'esbuild'
import fs from 'node:fs'
for(const [prefix,label] of [['../MF-ALP-010','before'],['.','after']]){
 if(label==='before'&&process.env.CACHED)continue
 const file='local/'+label+'.mjs'
 const script=`
 import {models} from '${prefix}/lab/src/poses.js'
 import {Vector3,Group} from 'three'
 import fs from 'node:fs'
 import {replay} from '${prefix}/lab/src/ghost.js'
 const r=replay(JSON.parse(fs.readFileSync('${prefix}/lab/src/showcase.json')).lap)
 const ticks=JSON.parse(fs.readFileSync('proof/qa.json')).switches.map(x=>x[0]).slice(1)
 globalThis.self=globalThis
 globalThis.createImageBitmap=async()=>({width:1,height:1})
 globalThis.ProgressEvent=class {}
 const root=new Group(),draw=await models(root)
 for(const t of ticks){
  for(const i of [t-1,t]){
   const key=draw(r.at(i),'atlas')
   root.updateMatrixWorld(true)
   const mesh=draw.current
   mesh.skeleton.update()
   const a=new Float32Array(3*mesh.geometry.attributes.position.count),v=new Vector3()
   for(let j=0;j<a.length/3;j++) mesh.getVertexPosition(j,v).toArray(a,j*3)
   if(!a.every(Number.isFinite))throw Error('Nonfinite vertex')
   fs.writeFileSync('local/${label}-'+i+'.v',a)
  }
 }
 console.log('${label}',ticks.length)
 `
 await build({stdin:{contents:script,resolveDir:process.cwd()},bundle:true,format:'esm',target:'es2022',platform:'node',outfile:file,loader:{'.bin':'binary','.glb':'binary'}})
 await import('../'+file)
}
