import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {resolve,relative} from 'node:path'
import {gzipSync} from 'node:zlib'
const p=process.env.PHOTO,read=f=>fs.readFileSync(resolve(p,f)),sha=b=>createHash('sha256').update(b).digest('hex')
const compact=process.env.COMPACT==='1',suffix=compact?'-compact':''
const report=JSON.parse(read('proof/Arroyo'+suffix+'-compile.json'))
if(sha(read('Arroyo'+suffix+'.html'))!==report.output)throw Error('unverified reference')
function file(id){
 const {hash}=report.steps.find(s=>s.stage===id)
 const bytes=read('.cache/'+hash)
 if(sha(bytes)!==hash)throw Error('cache mismatch '+id)
 return bytes
}
const parts=['house','rooms','garden'].map(k=>{
 const data=file('mesh-'+k)
 return '<script data-package="'+k+'">(window.rfParts??={}).'+k+'=['+data.length+',"'+gzipSync(data).toString('base64')+'"]</script>'
}).join('')
const source=`import {version,backend,decode,stream,residency,surfaceLibrary,lighting} from '@barros/renderforge'
import * as T from 'three'
import {profile} from './profile.js'
import {gardenLayer} from 'station/gaussian/runtime.js'
import {controls} from 'station/src/tour.js'
import spec from 'station/generated/Arroyo.json'
import bytes from 'bake:closed'
import second from 'bake:open'
import oak from 'station/maps/oak.png'
import mineral from 'station/maps/mineral.png'
import woven from 'station/maps/woven.png'
import garden from 'station/maps/garden.png'
import oakMaster from 'station/materials/oak.png'
import boucle from 'station/materials/boucle.png'
const {mat,prepareInk}=surfaceLibrary({atlases:[oak,mineral,woven,garden],masters:{oak:oakMaster,boucle}})
`+read('src/main.js').toString().split('async function main(){').map((s,i)=>i?'async function main(){'+s:'').join('').replace('lighting(scene,gl,spec,s)','lighting(scene,gl,spec,s,{profile:profile(spec),bytes,second})').replace('window.rf=rf','window.rf=rf;rf.engineVersion=version')
const out=await build({stdin:{contents:source,resolveDir:resolve('consumers/arroyo')},metafile:true,bundle:true,write:false,minify:true,legalComments:'none',loader:{'.png':'dataurl'},alias:{three:'three','@barros/renderforge':resolve(process.env.RF||'RenderForge','src/index.js'),station:p},plugins:[{name:'probe',setup(b){
 if(compact)b.onLoad({filter:/\.png$/},a=>{
 const f=relative(p,a.path),alt='.webp/'+f.replace('/','-').replace('.png','.webp')
 const lock=JSON.parse(read('proof/webp.json'))[f]
 if(lock.source!==sha(read(f))||lock.output!==sha(read(alt)))throw Error('Texture lock '+f)
 return {contents:'export default "data:image/webp;base64,'+read(alt).toString('base64')+'"',loader:'js'}
 })
 b.onResolve({filter:/^bake:/},a=>({namespace:'gi',path:a.path.slice(5)}))
 b.onLoad({filter:/.*/,namespace:'gi'},a=>({contents:file('GI-'+a.path),loader:'binary'}))
}}]})
const html=read('index.html').toString().replace('<!--script-->',()=>parts+'<script>'+out.outputFiles[0].text+'</script>')
fs.writeFileSync('work/Arroyo-RF'+suffix+'.html',html)
fs.writeFileSync('proof/arroyo'+suffix+'-inputs.json',JSON.stringify(Object.keys(out.metafile.inputs),null,2))
console.log(sha(html),html.length)
