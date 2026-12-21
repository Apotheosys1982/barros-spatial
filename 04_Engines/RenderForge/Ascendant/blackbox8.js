import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
const b=await chromium.launch({channel:'chrome'})
const errors=[],out={errors,build:createHash('sha256').update(fs.readFileSync('Aether.html')).digest('hex'),chrome:b.version()}
try{
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))})
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:60000})
await p.click('#enter')
await p.evaluate(()=>{rf.freeze();rf.mode('walk')})
out.materials=await p.evaluate(()=>{
 const {gl,scene,draw}=rf,ctx=gl.getContext(),records={},out={}
 draw(0)
 scene.traverse(o=>{
 const m=o.material,k=m?.userData?.ink
 if(!k)return
 const {map,normalMap,roughnessMap,metalnessMap,aoMap}=m,cb=a=>a?.name
 const prog=gl.properties.get(m).currentProgram
 const loc=s=>!!prog&&ctx.getUniformLocation(prog.program,s)!==null
 const pass=['map','normalMap','roughnessMap','metalnessMap','aoMap'].every(loc)
 const data={sources:[map,normalMap,roughnessMap].map(cb),colors:[map.colorSpace,normalMap.colorSpace,roughnessMap.colorSpace],size:map.image.width,packed:roughnessMap===aoMap&&aoMap===metalnessMap,aniso:map.anisotropy,mips:map.generateMipmaps,uv:!!o.geometry.attributes.uv,compiled:pass}
 if(!records[k]?.compiled)records[k]=data
 })
 const slots=['slateColor','slateRelief','slateORM','firnColor','firnRelief','firnORM']
 const terrain=gl.properties.get(scene.getObjectByName('Meridian Range').material)
 for(let id of slots){let l=ctx.getUniformLocation(terrain.currentProgram.program,id);out[id]=l?ctx.getUniform(terrain.currentProgram.program,l):null}
 return {records,terrain:out,webgl:ctx.getError(),memory:gl.info.memory,heap:performance.memory?.usedJSHeapSize}
})
console.log(Object.keys(out.materials.records),out.materials.terrain)
assert.equal(Object.keys(out.materials.records).length,14)
for(let [k,v] of Object.entries(out.materials.records))assert(v.compiled&&v.packed&&v.uv&&v.mips&&v.colors.join()==='srgb,,',k)
assert(Object.values(out.materials.terrain).every(Number.isInteger))
const go=async(key,n)=>{
 await p.keyboard.down(key)
 const pos=await p.evaluate(n=>{for(let i=0;i<n;i++)rf.draw(.06);return rf.pos.toArray()},n)
 await p.keyboard.up(key);return pos
}
out.route={}
let r=out.route
r.door=await go('s',16);await p.keyboard.press('e')
r.rail=await go('s',41)
r.east=await go('d',65);r.west=await go('a',125)
r.return=await go('d',54)
r.chamber=await go('w',100)
console.log(r)
assert(r.door[2]<14&&r.rail[2]>17.5&&r.rail[2]<18&&r.east[0]>9&&r.east[0]<10&&r.west[0]<-9&&r.west[0]>-10&&r.chamber[2]<3.3)
for(let i=0;i<13;i++){
 await p.keyboard.press('q');assert(await p.evaluate(()=>{rf.draw(.05);return rf.s.mode==='detail'&&rf.gl.getContext().getError()===0}))
}
const cameras=JSON.parse(fs.readFileSync('views.json','utf8'))
out.captures=[]
await p.setViewportSize({width:3840,height:2160})
await p.evaluate(()=>rf.view.size());await p.waitForFunction(()=>rf.gl.getContext().drawingBufferWidth===3840)
for(const [id,eye,target,fov] of cameras.filter(q=>['solstice','roof','rear','vesper','range','buttress','terrace'].includes(q[0]))){
 const {data,...meta}=await p.evaluate(({id,eye,target,fov})=>{
 const {s,cam,gl,view,draw}=rf
 s.azimuth=id==='solstice'?2.49:.32;s.door=0;s.open=false;s.time=.2;draw(0)
 cam.position.set(...eye);cam.lookAt(...target);cam.fov=fov;cam.updateProjectionMatrix();view.render(s)
 const ctx=gl.getContext()
 return {id,width:ctx.drawingBufferWidth,height:ctx.drawingBufferHeight,target:[view.target.width,view.target.height],msaa:view.target.samples,azimuth:s.azimuth,data:gl.domElement.toDataURL('image/jpeg',.985).split(',')[1],error:ctx.getError()}
 },{id,eye,target,fov})
 fs.writeFileSync('evidence/4K-'+id+'.jpg',Buffer.from(data,'base64'))
 assert(meta.width===3840&&meta.height===2160&&meta.msaa>0&&!meta.error)
 out.captures.push(meta)
}
assert.equal(errors.length,0)
console.log(out.captures.length)
}finally{fs.writeFileSync('evidence/blackbox8.json',JSON.stringify(out,null,2));await b.close()}
