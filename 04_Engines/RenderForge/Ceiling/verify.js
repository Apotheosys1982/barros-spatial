import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {execSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const doc=process.env.FILE||'Solace-V2.html'
const folder=doc==='Solace-V2.html'?'proof/':'proof/latest/'
fs.mkdirSync(folder,{recursive:true})
const audit={hash:createHash('sha256').update(fs.readFileSync(doc)).digest('hex'),size:fs.statSync(doc).size,frames:{},errors:[],web:[],memory:[]}
function meter(){
 audit.memory.push(execSync('sysctl -n vm.swapusage; memory_pressure -Q; sysctl -n hw.memsize machdep.cpu.brand_string').toString().trim())
}
meter()
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']}),p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
try{
audit.browser=b.version()
p.on('pageerror',e=>audit.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')audit.errors.push(m.text().slice(0,600))});p.on('request',r=>{if(/^http/.test(r.url()))audit.web.push(r.url())})
const start=performance.now()
await p.goto(pathToFileURL(process.cwd()+'/'+doc).href)
await p.waitForFunction(()=>window.rf)
audit.startupMS=performance.now()-start
audit.gl=await p.evaluate(()=>{
 rf.freeze()
 const {scene,view,actual,gl}=rf,ts=new Set(),gs=new Set(),ms=new Set(),ch={}
 let geometry=0,texels=0
 scene.traverse(o=>{if(o.isMesh){
 const g=o.geometry,m=o.material
 if(!gs.has(g)){
 gs.add(g)
 for(let a of [...Object.values(g.attributes),g.index])geometry+=a?.array?.byteLength||0
 }
 geometry+=(o.instanceMatrix?.array.byteLength||0)+(o.instanceColor?.array.byteLength||0)
 for(let t of [m.map,m.normalMap,m.roughnessMap])if(t&&!ts.has(t)){texels+=t.image.width*t.image.height;ts.add(t)}
 if(m.userData.ink)ch[m.userData.ink]=[m.map.image.width,m.map.image.height,m.map.colorSpace,m.normalMap.colorSpace,m.map.anisotropy,m.map.generateMipmaps,m.map.minFilter,m.roughnessMap===m.aoMap&&m.aoMap===m.metalnessMap]
 ms.add(m)
 }})
 return {actual,ch,resources:gl.info.memory,materials:ms.size,geometry,rgba8mipsEstimate:texels*16/3,shadow:scene.children.find(o=>o.isDirectionalLight).shadow.map.width,msaa:view.target.samples,halfFloat:view.target.texture.type,gl:gl.getContext().getParameter(gl.getContext().VERSION),jsHeap:performance.memory.usedJSHeapSize}
})
assert.equal(Object.keys(audit.gl.actual).length,15)
async function photo(id,file=id,gi=1){
 const base=await p.evaluate(({id,gi})=>{rf.pose(id);rf.s.gi=gi;rf.s.door=0;rf.draw();return rf.gl.domElement.toDataURL('image/jpeg',.97).split(',')[1]},{id,gi})
 fs.writeFileSync(folder+file+'.jpg',Buffer.from(base,'base64'))
}
for(let w of process.argv.includes('--quick')?[1280,1920]:[1280,1920,2560,3840]){
 await p.setViewportSize({width:w,height:w*9/16})
 const size=await p.evaluate(()=>{
 const {view,gl}=rf;view.size();rf.draw();const ctx=gl.getContext()
 return [innerWidth,innerHeight,devicePixelRatio,view.target.width,view.target.height,ctx.drawingBufferWidth,ctx.drawingBufferHeight]
 })
 console.log(size);assert.equal(size[3],w);assert.equal(size[5],w)
 let row=audit.frames[w]={size}
 if(w<=1920){
 for(const [name,lo,hi] of [['outside',.25,9],['inside',10,39]]){
 let frames=process.argv.includes('--quick')?38:146
 let times=await p.evaluate(async({lo,hi,frames})=>{
 const f=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())))
 const arr=[];let t=await f()
 for(let i=-6;i<frames;i++){
 rf.tour(lo+(hi-lo)*Math.max(i,0)/frames);rf.draw()
 const now=await f();if(i>=0)arr.push(now-t);t=now
 }
 return arr
 },{lo,hi,frames})
 let sorted=[...times].sort((a,b)=>a-b),fps=1000*frames/times.reduce((a,b)=>a+b)
 row[name]={fps,median:sorted[frames>>1],p95:sorted[Math.floor(frames*.95)],p99:sorted[Math.floor(frames*.99)],times}
 console.log(name,fps,row[name].p95)
 }}
 meter()
 if(!process.argv.includes('--quick')){
 if(w===1920){for(let [id] of JSON.parse(fs.readFileSync('cameras.json')))await photo(id);await photo('living','no-bounce',0)}
 if(w===3840)for(const id of ['street','living','bedroom','bath','detail'])await photo(id,'4K-'+id)
 }
}
audit.heap=await p.evaluate(()=>performance.memory.usedJSHeapSize)
}finally{await b.close();meter();fs.writeFileSync(folder+(process.argv.includes('--quick')?'trial.json':'benchmark.json'),JSON.stringify(audit,null,2))}
assert.deepEqual(audit.errors,[]);assert.deepEqual(audit.web,[])
