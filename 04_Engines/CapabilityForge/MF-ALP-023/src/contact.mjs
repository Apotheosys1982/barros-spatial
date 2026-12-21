import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const before=process.argv.includes('before'),dir=before?'../MF-ALP-021':'.',label=before?'before':'after'
const read=f=>fs.readFileSync(f,'utf8')
const sources=['state','route','ghost','showcase'].map(n=>"export * from './lab/src/"+n+".js'").join('\n')
await build({stdin:{contents:sources,resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'local/sample.mjs'})
const {expert,replay,start,takeoffPitch,pitch,bankRoll}=await import('../local/sample.mjs')
// Instrument only the test bundle. Independent downward ray / triangle intersections.
const probe=`
 if(opt.measure){
 const mesh=snow.geometry, xyz=mesh.attributes.position, idx=mesh.index
 const tris=[],at=i=>new T.Vector3().fromBufferAttribute(xyz,idx.getX(i)).applyMatrix4(snow.matrixWorld)
 const row=mesh.userData.nearRow??152
 for(let r=row-3;r<=row+2;r++)for(let c=53+Math.round(q.x/1.285714);c<=58+Math.round(q.x/1.285714);c++)
 for(let i of [(r*112+c)*6,(r*112+c)*6+3])tris.push([at(i),at(i+1),at(i+2)])
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),ground=new T.Vector3(),v=new T.Vector3()
 const gaps=Array(16).fill(Infinity),tops=Array(16).fill(-Infinity)
 const local=new T.Matrix4().copy(swivel.matrixWorld).invert()
 const t=new T.Vector3()
 swivel.traverseVisible(o=>{
 if(!o.isMesh)return
 for(let i=0;i<o.geometry.attributes.position.count;i++){
  o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld)
  t.copy(v).applyMatrix4(local)
  if(t.y>.21)continue
  const j=Math.floor(8+10*(t.z*Math.cos(q.yaw)-t.x*Math.sin(q.yaw)))
  if(j<0||j>15)continue
  ray.origin.copy(v);ray.origin.y=3
  for(const [a,b,c] of tris)if(ray.intersectTriangle(a,b,c,false,ground)){
   const mm=Math.round((v.y-ground.y)*1000)
   gaps[j]=Math.min(gaps[j],mm);tops[j]=Math.max(tops[j],mm);break
  }
 }
 })
 window.groundTest={activePose,gaps,tops}
 }`
await build({entryPoints:[dir+'/lab/src/main.js'],bundle:true,minify:true,target:'es2020',outfile:'local/probe.js',loader:{'.bin':'binary','.mp3':'dataurl','.glsl':'text','.webp':'dataurl','.jpg':'dataurl','.glb':'binary'},plugins:[{name:'probe',setup(b){b.onLoad({filter:/\/view\.js$/},a=>({contents:read(a.path).replace('  rf.render()','  rf.render()\n'+probe)}))}}]})
fs.writeFileSync('local/test.html',read(dir+'/web/index.html').replace(/alpine-[\da-f]{12}\.js/g,'probe.js'))
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:591},offline:true})
 p.on('pageerror',e=>console.error(e.message.slice(0,180)))
 await p.goto(pathToFileURL(process.cwd()+'/local/test.html').href,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:60000})
 await p.click('#confirm')
 const results=[]
 fs.mkdirSync("/tmp/alpine23",{recursive:true})
 const cases=[[4780,.22,.28,true],[4958,-.51,-.54,true],[5214,.19,.16,true],[4958,0,0,false],[4780,.86,.6,false],[5214,-.84,-.6,false],[102,.1,0,true,0,'air'],[124,.6,.43,true,9,'ridge'],[267,-.52,-.45,false,-10,'basin'],[183,0,0,false,0,'kestrel'],[311,.18,.16,true,0,'ridge'],[403,-.24,-.25,false,7,'basin'],[208,0,0,false,0,'kestrel',{cool:.46}],[210,.1,.16,false,0,'park',{cool:.35}],[211,0,0,false,0,'ridge',{cool:.14}],[311,0,0,true,0,'park',{jumpTick:27,lift:.96}]]
 for(const course of ['park','kestrel','ridge','basin','air']){
  const run=replay(expert(course,'female').lap)
  const landing=run.events.find(e=>e.name==='LandingCompleted'&&e.lip>=0).tick
  const lift=run.events.find(e=>e.name==='JumpStarted'&&e.lip>=0).tick
  for(const tick of [lift-4,landing,landing+10,landing+41,landing+90,...run.events.filter(e=>e.name==='JumpStarted'&&e.lip>=0).slice(1).map(e=>e.tick-3)]){

   const q=run.at(tick)
   if(q.height===0)cases.push([q.s,q.edge,q.yaw,q.tucked,q.x,course,{...q}])
  }
 }
 for(const athlete of ['male','female','base'])for(const [i,[s,edge,yaw,tucked,x=0,course='park',extra]] of cases.entries()){
 const q={...start('free',1,'Powder',course),s,x,edge,yaw,heading:yaw*.9,tucked,compress:tucked?.72:.09+.38*Math.abs(edge),v:38,transfer:edge,bank:bankRoll(x,s),tip:takeoffPitch(s,course)-pitch(s),...extra,athlete:athlete==='female'?athlete:'male'}
 const result=await p.evaluate(([q,method,pic])=>{
 const opt={lens:'chase',method,measure:true}
 alpine.renderInspection(q,opt)
 const r=window.groundTest
 if(pic){
 const jpeg=()=>document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]
 r.chase=jpeg()
 alpine.renderInspection(q,{...opt,measure:false,heroFrame:[3.45*Math.cos(q.yaw)-1.2*Math.sin(q.yaw),.47,3.45*Math.sin(q.yaw)+1.2*Math.cos(q.yaw),22,.47]})
 r.side=jpeg()
 }
 return r
 },[q,athlete==='base'?'base':'atlas',i<6||i===7||i===10])
 for(const key of ['side','chase'])if(result[key]){fs.writeFileSync('/tmp/alpine23/'+label+'-'+athlete+'-'+i+'-'+key+'.jpg',Buffer.from(result[key],'base64'));delete result[key]}
 results.push({athlete,course,s,x,tucked,edge,yaw,...result})
 console.log(athlete,i,result.activePose,result.gaps.join(' '),result.tops.at(-1))
 }
 fs.writeFileSync('proof/contact-'+label+'.json',JSON.stringify(results,null,1))
}finally{await b.close()}
