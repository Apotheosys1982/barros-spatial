import {resolve} from 'node:path'
import {build} from 'esbuild'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import {Store,atomic} from './core/cache.js'
import {encode} from './core/encode.js'
import {compile,json,digest,sha} from './core/ir.js'
import {native,palettes,palette} from './core/native.js'
const read=p=>fs.readFileSync(p),paths=ls=>Object.fromEntries(ls.map(x=>[x,digest(x)]))
export async function produce(input,{compact=false,preview=false,transportOnly=false,cache='.cache',label=input.id,output=label+'.html'}={}){
 if(!/^[-\w]+$/.test(label)||label.toLowerCase()==='index'||output.toLowerCase()==='index.html')throw Error('Invalid or reserved build name')
 for(const dir of ['proof','generated'])fs.mkdirSync(dir,{recursive:true})
 const start=performance.now(),plan=compile(input),store=new Store(cache),get=store.get.bind(store)
 const base=paths(['scenes/schema.json','core/ir.js','core/cache.js','package-lock.json'])
 const geom={},swatches={},ir=plan.params
 const meshes=paths(['core/encode.js','core/layout.js','core/decode.js','core/kit.js'])
 const spans=Object.fromEntries(Object.entries(plan.materials).map(([k,v])=>[k,v[0]]))
 for(const zone of ['house','rooms','garden']){
 let params=zone==='garden'?[ir.terrace]:zone==='rooms'?[ir.length,ir.sofaOffset]:[ir.length,ir.terrace,ir.windowWidth,ir.frame]
 const file='./src/'+zone+'.js'
 geom[zone]=await get('mesh-'+zone,{base,meshes,params,src:digest(file),dependencies:zone==='garden'?paths(['src/context.js']):{},spans},async()=>encode(zone,(await import(file+'?v='+digest(file)))[zone],plan))
 }
 plan.maps=palettes(plan)
 for(let [k,m] of Object.entries(plan.maps)){
 const a=await get('diffuse-'+k,{diffuse:[m.sha,m.q,m.met],code:digest('core/native.js')},()=>palette(m))
 swatches[k]=new Float32Array(a.buf.buffer.slice(a.buf.byteOffset,a.buf.byteOffset+a.buf.length))
 }
 const workers=Number(process.env.RF_THREADS||4)
 if(!Number.isInteger(workers)||workers<1||workers>8)throw Error('RF_THREADS must be an integer from 1 to 8')
 const binary=cache+'/tracer'
 const exe=await get('native-code',{src:digest('bake.cpp'),arch:process.arch,compiler:execFileSync('c++',['--version']).toString()},()=>{
 execFileSync('c++',['-O3','-ffp-contract=off','-std=c++17','bake.cpp','-o',binary+'.new'])
 const buf=read(binary+'.new');fs.unlinkSync(binary+'.new');return buf})
 if(!fs.existsSync(binary)||digest(binary)!==exe.hash){atomic(binary,exe.buf);fs.chmodSync(binary,0o755)}
 const field={}
 for(let state of ['closed','open']){
 const open=state==='open',spp=preview?2:open?plan.transport.openSamples:plan.transport.spp
 const exported=await get('export-'+state,{house:geom.house.hash,rooms:geom.rooms.hash,maps:Object.fromEntries(Object.entries(plan.maps).map(([k,m])=>[k,[m.span,m.met,m.q,m.sha]])),lights:[plan.practicals,plan.sun,plan.lighting],hinge:plan.interaction,code:digest('core/native.js')},async()=>gzipSync(await native(plan,[geom.house.buf,geom.rooms.buf],swatches,open),{level:2}))
 const light=await get('GI-'+state,{tracer:exe.hash,geometry:exported.hash,...(JSON.stringify([plan.lighting.sky,plan.lighting.horizon])===JSON.stringify([[0.635, 0.745, 0.946],[1.06, 0.951, 0.85]])?{}:{sky:plan.lighting.sky,horizon:plan.lighting.horizon}),grid:plan.grid,spp,depth:plan.transport.bounces},()=>{
 atomic(cache+'/geometry.bin',gunzipSync(exported.buf))
 execFileSync('./tracer',[plan.practicals.length+1,spp,plan.transport.bounces,workers,'lighting.raw',...plan.grid.lo,...plan.grid.hi,...plan.lighting.sky,...plan.lighting.horizon].map(String),{cwd:cache,stdio:'inherit'})
 const f=read(cache+'/lighting.raw');fs.unlinkSync(cache+'/geometry.bin');fs.unlinkSync(cache+'/lighting.raw')
 if(f.length!==1520640)throw Error('invalid field')
 return f})
 field[state]=light
 console.log(label,state,spp,light.hash.slice(0,12))
 }
 if(!transportOnly){
 const smooth=plan.mirror.transition==='smooth'
 if(plan.mirror.transition!==undefined&&!smooth)throw Error('Unsupported mirror profile')
 const recipes=(await get('material-recipes',{materials:plan.materials,tiers:digest('materials/tiers.json')},()=>Buffer.from(JSON.stringify(plan.materials)))).buf
 const files={'compiled.json':Buffer.from(JSON.stringify(plan)),'recipes.json':recipes,...Object.fromEntries(Object.entries({...geom,...field}).map(([k,v])=>[k+'.raw',v.buf]))}
 const client=paths(['compile.js','gaussian/runtime.js','gaussian/tree.js','gaussian/crown.json','src/main.js','src/materials.js','src/lighting.js','src/tour.js','hdr.js','index.html','THREE-LICENSE.txt','materials/look.js','materials/tiers.json',...fs.readdirSync('core').filter(n=>n.endsWith('.js')).map(n=>'core/'+n)])
 for(let name of ['oak','mineral','garden','woven'])client[name]=digest('maps/'+name+'.png')
 for(const m of Object.values(plan.maps))client[m.master]=m.sha
 const converted=new Map()
 if(compact){
  const report=json('proof/webp.json')
  for(const m of Object.values(plan.maps)){
   const f=m.master,alt='.webp/'+f.replace('/','-').replace('.png','.webp')
   if(report[f].source!==digest(f)||report[f].output!==digest(alt))throw Error('Repack '+f)
   converted.set(resolve(f),resolve(alt));client[alt]=digest(alt)
  }
 }
 const html=await get('distribution',{plan,base,client,keys:Object.values(files).map(sha)},async()=>{
 const parts=['house','rooms','garden'].map(k=>{
  const data=files[k+'.raw'],gz=gzipSync(data,{level:6})
  return '<script data-package="'+k+'">(window.rfParts??={}).'+k+'=['+data.length+',"'+gz.toString('base64')+'"]</script>'
 }).join('')
 const js=(await build({entryPoints:['src/main.js'],minify:true,bundle:true,write:false,format:'iife',loader:{'.png':'dataurl'},plugins:[{name:'SpatialIR',setup(b){
 if(compact)b.onLoad({filter:/\.png$/},a=>converted.has(a.path)?{contents:'export default "data:image/webp;base64,'+read(converted.get(a.path)).toString('base64')+'"',loader:'js'}:undefined)
 if(smooth)b.onResolve({filter:/core\/optics\.js$/},()=>({path:resolve('core/fade.js')}))
 b.onResolve({filter:/\.(raw|json)$/},a=>{const id=a.path.split('/').at(-1);if(files[id])return {path:id,namespace:'inputs'}})
 b.onLoad({filter:/.*/,namespace:'inputs'},a=>({contents:files[a.path],loader:a.path.endsWith('json')?'json':'binary'}))
 }}],legalComments:'none'})).outputFiles[0].text
 return gzipSync(read('index.html').toString().replace('Garden Residence ·','Garden Residence · V2 ·').replace('Garden residence</div>',(plan.id==='Solace-V2'?'Garden residence':plan.id+' · Garden residence')+'</div>').replace('h145m138 0h110','h145m'+(193-25*ir.windowWidth)+' 0h'+(ir.windowWidth*50)).replace('y="151"', 'y="'+(151+50*ir.sofaOffset)+'"').replace('543 sq ft',Math.round(plan.area*10.76391)+' sq ft').replace('<!--script-->',()=> '<!-- '+read('THREE-LICENSE.txt')+'\n'+read('node_modules/meshoptimizer/LICENSE.md')+' -->\n'+parts+'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>'),{level:2})
 })
 const raw=gunzipSync(html.buf)
 if(!fs.existsSync(output)||digest(output)!==sha(raw))atomic(output,raw)
 if(process.argv.includes('--modular')&&label===input.id){
 const path='modular/'
 fs.mkdirSync(path,{recursive:true})
 let count=0
 const page=raw.toString().replace(/<script data-package="(\w+)">([^<]+)<\/script>/g,(_,zone,js)=>{atomic(path+zone+'.js',js);count++;return ''})
 if(count!==3)throw Error('Incomplete bundles')
 atomic(path+'index.html',page)
 }
 atomic('generated/'+label+'.json',JSON.stringify(plan,null,2))
 }
 const log={id:plan.id,ms:performance.now()-start,output:transportOnly?null:digest(output),steps:store.log}
 atomic('proof/'+label+'-compile.json',JSON.stringify(log,null,2));return log
}
if(import.meta.url==='file://'+process.argv[1]){
 const input=json(process.argv.slice(2).find(v=>!v.startsWith('--'))||'scenes/arroyo.json')
 const preview=process.argv.includes('--preview')
 const compact=process.argv.includes('--compact')
 await produce(input,{compact,preview,label:input.id+(preview?'-preview':'')+(compact?'-compact':''),transportOnly:process.argv.includes('--bake')})
}
