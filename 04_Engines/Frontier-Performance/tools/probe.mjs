import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
const rev=process.argv[2]||'before',dir=rev==='before'?'../Frontier-Recreation/':'./'
const file='evidence/instrument.html'
const bundle=await build({entryPoints:[dir+'/src/main.js'],bundle:true,write:false,format:'iife',target:'chrome120',minify:true,loader:{'.jpg':'dataurl','.glb':'binary'},supported:{'inline-script':false},plugins:[{name:'probe',setup(b){
 b.onLoad({filter:/\/src\/(world|recreation-forge|sports|recreation)\.js$/},({path})=>{
 let s=read(path,'utf8')
 for(const [k,pat] of Object.entries({animation:'state.atmosphere.tick(elapsed,camera)',navigation:'navigation.update(dt,state.wildlife)',sports:rev==='before'?'logic.tick(dt)':'logic.tick(dt,!api.hidden)',deck:'bounce.step(dt)',director:'director.tick(dt,player)',decision:'step(a,dt)',pose:'draw(a,dt)',path:'route(a.pos,target,blocked,inside?.21:.62,inside?1100:1600)',party:'party.step(dt,[...director.participants(),...state.wildlife.guests()])',habitat:'hf.update(paused?',pool:'state.pool.update(elapsed,dt,swimmers)',interact:'state.interaction.update()',cabins:'record.behavior?.update(dt)',wild:'state.wildlife?.update(dt,'})){
 const expr=k==='wild'?s.match(/state\.wildlife\?\.update\(dt,[\s\S]*?\[\]\)/)?.[0]:k==='habitat'?s.match(/hf\.update\(paused\?[^\n]+/)?.[0]:pat
 if(expr)s=s.replace(k==='decision'?'    '+expr:expr,'globalThis.measure("'+k+'",()=>'+expr+')')
 }
 s=s.replace('draw(now,true);','beginSample(state,camera,renderer,now);draw(now,true);endSample();').replace('renderer.render(state.rec?.hf.scene??state.scene,camera);','probeRender(renderer,state.rec?.hf.scene??state.scene,camera);')
 return {contents:s,loader:'js'}
 })
}}]})
function instruments(){
 const w=window;let q=[],y,start,gl,ext
 w.samples=[];w.skip=[];w.measure=(key,fn)=>{if(!y)return fn();if(skip.includes(key))return;let t=performance.now(),out=fn();y[key]=(y[key]||0)+performance.now()-t;return out}
 w.beginSample=(state,camera,r,now)=>{
  w.access={state,camera,r};if(!gl){gl=r.getContext();ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')}
  while(q.length&&gl.getQueryParameter(q[0][0],gl.QUERY_RESULT_AVAILABLE)){let [a,row]=q.shift();if(!gl.getParameter(ext.GPU_DISJOINT_EXT))row.gpu=gl.getQueryParameter(a,gl.QUERY_RESULT)/1e6;gl.deleteQuery(a)}
  y={now};start=performance.now()
 }
 w.probeRender=(r,scene,camera)=>{
  if(!y)return r.render(scene,camera)
  if(skip.includes('render'))return
  const lights=[]
  if(skip.includes('lights'))scene.traverseVisible(m=>{if(m.isLight){lights.push(m);m.visible=false}})
  if(skip.includes('shadow'))r.shadowMap.needsUpdate=false
  if(skip.includes('force'))r.shadowMap.needsUpdate=true
  const query=ext&&q.length<15?gl.createQuery():null
  if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
  let t=performance.now()
  r.render(scene,camera);y.render=performance.now()-t
  if(query){gl.endQuery(ext.TIME_ELAPSED_EXT);q.push([query,y])}
  for(const l of lights)l.visible=true
  y.calls=r.info.render.calls;y.tri=r.info.render.triangles
 }
 w.endSample=()=>{y.cpu=performance.now()-start; y.heap=performance.memory.usedJSHeapSize;samples.push(y);y=null}
 w.census=()=>{
  let {state:s,r}=access,rec=s.rec,scene=rec?.hf.scene??s.scene,n=0,lights=0,cast=0,mesh=0,groups={}
  scene.traverseVisible(o=>{n++;if(o.isLight){lights++;if(o.castShadow)cast++}if(o.isMesh){mesh++;let a=o;while(a.parent&&a.parent!==scene)a=a.parent;const name=a.name||a.type+'-'+a.id;groups[name]=(groups[name]||0)+1}})
  return {n,lights,cast,mesh,groups:Object.entries(groups).sort((a,b)=>b[1]-a[1]).slice(0,10),memory:{...r.info.memory},programs:r.info.programs.length,riders:rec?.bounce.size,room:rec?.hf.index}
 }
}
write(file,read('index.template.html','utf8').replace('/*__STYLE__*/',()=>read('src/style.css','utf8')).replace('/*__BUNDLE__*/',()=> '('+instruments.toString()+')();'+bundle.outputFiles[0].text))
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
const out=[],trace=[]
try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
 p.on('pageerror',console.error)
 const c=await p.context().newCDPSession(p)
 await p.goto('file://'+resolve(file));p.setDefaultTimeout(5500);await p.click('#start-game')
 await p.evaluate(()=>{let r=access.r,f=r.shadowMap.render;r.shadowMap.render=function(a,...args){if(r.shadowMap.enabled&&(r.shadowMap.needsUpdate||r.shadowMap.autoUpdate)&&a.length)window.passes+=a.length;return f.call(this,a,...args)}})
 c.on('Tracing.dataCollected',({value})=>{for(const e of value)if(e.dur&&/^(MinorGC|MajorGC|V8\.GCScavenger|V8\.GCCompactor)/.test(e.name))trace.push([e.name,e.ts,e.dur,e.tid])})
 await c.send('Tracing.start',{categories:'v8,devtools.timeline',transferMode:'ReportEvents'})
 async function sample(name,off=''){
 await p.evaluate(o=>window.skip=o?o.split(' '):[],off)
 await p.waitForTimeout(390)
 const row=await p.evaluate(async()=>{
 samples.length=0;window.passes=0
 while(samples.length<35)await new Promise(requestAnimationFrame)
 return {samples,passes,...census()}
 })
 const av=k=>Math.round(1000*row.samples.reduce((x,a)=>x+(a[k]||0),0)/row.samples.length)/1000
 out.push({name,off,...row})
 console.log(name,off,av('cpu'),av('render'),av('gpu'),av('calls'),row.passes)
 write('evidence/'+rev+'-probe.json',JSON.stringify(out));await p.evaluate(()=>window.skip=[])
 }
 const go=async dest=>{await p.evaluate(k=>worldShell.recreation.go(k),dest);await p.waitForTimeout(460)}
 const act=async()=>{await p.click('#rec-use');await p.waitForTimeout(440)}
 for(let k of ['','render','lights','force','shadow','wild pool cabins director deck',''])await sample('yard',k)
 await go('mat');await act()
 await p.evaluate(()=>{const d=worldShell.recreation;for(const a of d.director.profiles.filter(a=>!a.controlled&&!a.member)){if(d.bounce.join(a.id,a.species)){a.phase='jump';a.left=45}}})
 for(let k of ['','deck','director','director deck sports',''])await sample('deck',k)
 await go('court');for(let k of ['','sports','cabins',''])await sample('court',k)
 await go('nest');await act();for(let k of ['','lights','wild pool cabins director deck',''])await sample('room',k)
 await p.click('#rec-extra');await sample('editor');await sample('editor','habitat');await p.click('[data-c=close]')
 await go('perch');await act();await sample('bird');await sample('bird','party')
 const done=new Promise(ok=>c.once('Tracing.tracingComplete',ok));await c.send('Tracing.end');await done;write('evidence/'+rev+'-gc.json',JSON.stringify(trace))
}finally{await b.close()}
