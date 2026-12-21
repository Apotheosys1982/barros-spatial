import {execFileSync} from 'node:child_process'
execFileSync('python3',['art_gate.py','authority.json','--through','5'])
execFileSync('shasum',['-a','256','-c','parts.sha'])
if(!fs.readFileSync('match.md','utf8').endsWith(fs.readFileSync('parts.sha','utf8')))throw Error('Unsealed asset dependencies')
for (const n of 'exterior alpine interior chair table hearth shelves pendant console telescope wall glazing'.split(' '))
 execFileSync('python3',['art_gate.py',n+'.json','--through','5'])
execFileSync('shasum',['-a','256','-c','channels.sha'])
import fs from 'node:fs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
execFileSync("shasum",["-a","256","-c","finish8.sha"])
const read=n=>fs.readFileSync(n,'utf8')
const spec=JSON.parse(read(process.argv[2]||'world.json'))
const profile=spec.profiles[process.argv[3]||spec.profile]
if(spec.version!==1||!profile||![4,6].includes(profile.octaves)||![1024,2048].includes(profile.shadow)||!spec.world.spawn.every(Number.isFinite))throw Error('Invalid world')
for(const [lo,hi,v] of Object.values(spec.controls))if(![lo,hi,v].every(Number.isFinite)||v<lo||v>hi)throw Error('Invalid control')
const registry=JSON.parse(read('capabilities.json')).plugins
const ids=spec.world.plugins
function tuple(arr,n){return Array.isArray(arr)&&arr.length===n&&arr.every(Number.isFinite)}
if(!tuple(spec.world.spawn,3)||!tuple(spec.world.sun,3)||!tuple(spec.world.fog,2)||spec.world.fog[1]<=spec.world.fog[0]||
   !['night','exposure','azimuth','elevation'].every(k=>tuple(spec.controls[k],3))||
   spec.shots.length!==5||spec.shots.some(s=>s.length!==3||!s.every(v=>tuple(v,3))))throw Error('Scene shape')
for(const id of ids){
 if(!Object.hasOwn(registry,id)||!/^\w+$/.test(id))throw Error('Unknown plugin')
 for(const path of [registry[id].entry,...registry[id].requires||[]])fs.accessSync(path)
}
if(new Set(ids).size!==ids.length||!['alpine','dome','retreat'].every(x=>ids.includes(x)))throw Error('Plugin manifest')
function shader(id,stack=[]){
 if(stack.includes(id))throw Error('Recursive module')
 return read(id+'.glsl').replace(/#include "(\w+)"/g,(_,key)=>shader(key,[...stack,id])).replaceAll('OCTAVES',profile.octaves).replace(/^ +/gm,'')
}
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:ids.map(x=>'import {'+x+'} from "./'+registry[x].entry+'";').join('')+'import {run} from "./engine.js";run(['+ids+']).catch(e=>{document.body.textContent=e;console.error(e)})'},bundle:true,minify:true,write:false,loader:{'.png':'dataurl','.wasm':'binary','.f32':'binary','.glsl':'text'},define:{SPEC:JSON.stringify(spec),PROFILE:JSON.stringify(profile),SKY:JSON.stringify(shader('sky')),MIST:JSON.stringify(shader('mist')),BLOOM:String(profile.bloom)}})
const html=read('shell.html').replace('BUNDLE',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync('Aether.html',html)
console.log(Buffer.byteLength(html),createHash('sha256').update(html).digest('hex'))
