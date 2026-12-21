import {createRequire} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
const require=createRequire(path.resolve('../../Frontier-Party/package.json'))
const {build}=require('esbuild'),{chromium}=require('playwright-core')
export const ids=['sofa','cat','quilt','house']
export function write(file,s){fs.writeFileSync(file,Buffer.from(s.split(',').at(-1),'base64'))}
export async function browser(code,run){
 const {outputFiles}=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,
 nodePaths:[path.resolve('../../Frontier-Party/node_modules')],alias:{'three/addons':path.resolve('../../Frontier-Party/node_modules/three/examples/jsm'),three:path.resolve('../../Frontier-Party/node_modules/three')},loader:{'.png':'dataurl'},logLevel:'silent'})
 const b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.error(e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
 const inject=()=>p.addScriptTag({content:outputFiles[0].text})
 await run(p,inject)
 }finally{await b.close()}
}
// Rebuild into local/ with the probe and the host using one Three.js module.
// Never save over either production.
export async function fixture(host,code){
 const aether=host==='Aether'
 const dir=path.resolve(aether?'../../RenderForge/Aether':'../../PocketForge-Grove')
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8')
 const params={stdin:{contents:'',resolveDir:dir},alias:{'three/addons':path.join(dir,'node_modules/three/examples/jsm'),three:path.join(dir,'node_modules/three')},bundle:true,minify:true,write:false,loader:{'.png':'dataurl','.css':'text','.wasm':'binary'}}
 let head='<!doctype html><meta charset=utf-8><body><script>BUNDLE</script>'
 if(aether){
 const spec=JSON.parse(read('world.json')),profile=spec.profiles[spec.profile],registry=JSON.parse(read('capabilities.json')).plugins,ids=spec.world.plugins
 function shader(id){return read(id+'.glsl').replace(/#include "(\w+)"/g,(_,key)=>shader(key)).replaceAll('OCTAVES',profile.octaves).replace(/^ +/gm,'')}
 head=read('shell.html')
 params.define={SPEC:JSON.stringify(spec),PROFILE:JSON.stringify(profile),SKY:JSON.stringify(shader('sky')),MIST:JSON.stringify(shader('mist')),BLOOM:String(profile.bloom)}
 params.stdin.contents=ids.map(x=>'import {'+x+'} from "./'+registry[x].entry+'";').join('')+'import {run} from "./engine.js";run(['+ids+']);'
 }else params.stdin.contents='import "./src/app.js";'
 params.stdin.contents+=code.replace('./recipes/view.js',path.resolve('recipes/view.js'))
 const {outputFiles}=await build(params)
 const target=path.resolve('local/'+host+'.html')
 fs.writeFileSync(target,head.replace('BUNDLE',()=>outputFiles[0].text.replaceAll('</script','<\\/script')))
 return target
}
