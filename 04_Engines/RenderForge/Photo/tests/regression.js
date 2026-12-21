import {offline} from './browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {digest,json} from '../core/ir.js'
import {PNG} from 'pngjs'
const dir='proof/latest/'
fs.mkdirSync(dir,{recursive:true})
const src=process.argv[2]||'Continuity.html'
const spec=json('reference/holdout.json')
assert.equal(digest('reference/holdout.lock'),fs.readFileSync('reference/holdout.sha','utf8').split(' ')[0])
assert.deepEqual(spec,JSON.parse(fs.readFileSync('reference/holdout.lock','utf8').replace(',.52,',',0.52,')))
const data={reason:'Previously sealed views replayed as regressions',rows:[]}
await offline(async(p,build)=>{
 data.build=build
 for(const cond of spec.conditions){
 const frame=await p.evaluate(({camera:[pos,aim,fov],door=0,sunFactor=1})=>{
 const {cam,scene,s,gl,view}=rf
 scene.children.find(o=>o.isDirectionalLight).intensity=rf.spec.sun[4]*sunFactor
 s.time=0;s.door=door;s.gi=1;s.open=door===1;gl.shadowMap.needsUpdate=true;rf.draw()
 cam.position.fromArray(pos);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix()
 const before=s.mirrorFrames||0;view.render(s)
 return {png:gl.domElement.toDataURL().split(',')[1],mirror:(s.mirrorFrames||0)-before,glError:gl.getContext().getError()}
 },cond)
 const {png,...stat}=frame,bytes=Buffer.from(png,'base64')
 fs.writeFileSync(dir+cond.id+'.png',bytes)
 const a=PNG.sync.read(bytes),row={id:cond.id,...stat}
 assert.equal(stat.glError,0)
 for(let other of ['rt','path']){
 const b=PNG.sync.read(fs.readFileSync('reference/'+cond.id+'-'+other+'.png'))
 assert(a.width===b.width&&a.height===b.height)
 let sum=0,n=0,peak=0
 for(let i=0;i<a.data.length;i+=4){
 const d=Math.abs(.2126*(a.data[i]-b.data[i])+.7152*(a.data[i+1]-b.data[i+1])+.0722*(a.data[i+2]-b.data[i+2]))
 sum+=d;peak=Math.max(peak,d);n+=d>0
 }
 row[other]={displayMAE:sum/(a.width*a.height),peak,changed:n}
 }
 data.rows.push(row)
 }
},src,640)
fs.writeFileSync(dir+'regression.json',JSON.stringify(data,null,2))
console.log(data.rows)
