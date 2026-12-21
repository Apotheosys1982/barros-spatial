import {probes} from '../core/probes.js'
import {DataUtils} from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {json,digest,compile} from '../core/ir.js'
import {createGunzip} from 'node:zlib'
const fallback='scenes/solstice.json'
const label=process.argv[2]||'Solstice'
const backup='../V2/core/probes.js'
const old=fs.existsSync(backup)?(await import('../'+backup)).probes:null
const path='proof/'+label+'-compile.json',r=fs.existsSync(path)?json(path):null
const plan=json(fs.existsSync('generated/'+label+'.json')?'generated/'+label+'.json':fallback)
const grid=plan.grid||compile(plan).grid, [X,Y,Z]=grid.counts,N=X*Y*Z
const report={output:r?.output,grid,controls:{},production:{},versions:Object.fromEntries(['core/native.js','bake.cpp','core/probes.js'].map(name=>[name,digest(name)]))}
if(r){
 const stages=r.steps.filter(e=>e.stage.startsWith('GI-')||e.stage.startsWith('export-'))
 report.hashes=Object.fromEntries(stages.map(s=>[s.stage,s.hash]))
 if(stages.length===4&&stages.every(s=>!s.hit))fs.writeFileSync('optics/cold.json',JSON.stringify(stages,null,2))
}
function control(mode,enabled,filter){
 const raw=new Float32Array(N*48),axis=mode==='bath'?2:0
 const split=grid.walls[axis?1:0]
 const j=Math.floor((split-grid.lo[axis])*(grid.counts[axis]-1)/(grid.hi[axis]-grid.lo[axis]))
 const pos=(x,y,z)=>x+X*y+X*Y*z
 for(let face=0;face<6;face++)for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++){
 const i=8*(face*N+pos(x,y,z)),bright=+(axis?z>j:x>j)
 raw[i+4]=bright
 raw[i+3]=enabled&&mode==='contact'?.1+.8*bright:.9
 raw[i+7]=enabled&&mode==='obstacle'&&x===j&&face===0?.1:.48
 }
 const walls=enabled&&['bath','division'].includes(mode)?grid.walls:[90,90]
 const sampled=filter(new Uint8Array(raw.buffer),{...grid,walls})
 const offset=axis?pos(29,5,j):pos(j,5,14)
 return DataUtils.fromHalfFloat(sampled.bounce.value.image.data[4*offset])
}
for(const key of ['division','bath','obstacle','contact']){
 const unprotected=control(key,false,probes),filtered=control(key,true,probes)
 const prior=old?control(key,true,old):undefined
 assert(unprotected>0)
 if(key==='contact')assert(filtered>0&&filtered<unprotected*.2);else assert.equal(filtered,0)
 report.controls[key]={unprotected,prior,filtered}
}
assert.throws(()=>probes(new Uint8Array(1024),grid),/Bad irradiance/)
const nan=new Float32Array(N*48);nan[7]=NaN
assert.throws(()=>probes(new Uint8Array(nan.buffer),grid),/Nonfinite/)
// Inspect the actual compressed export as a stream. No second copy of
// geometry and no native rebuild is required.
async function inspect(path,lights){
 let skip=lights*56,tail=Buffer.alloc(0),count=0,panes=0,textured=0,varied=0,max=0
 const stream=fs.createReadStream(path).pipe(createGunzip())
 for await(const chunk of stream){
 const buf=Buffer.concat([tail,chunk])
 let i=skip;skip=0
 for(;i+72<=buf.length;i+=72){
 const a=buf.readFloatLE(i+36),b=buf.readFloatLE(i+40),c=buf.readFloatLE(i+44)
 assert([a,b,c].every(Number.isInteger)&&a>=-1&&b>=0&&c>=0)
 count++
 if(a===-1)panes++
 else if(a||b||c){
 textured++;varied+=+(a!==b||a!==c)
 max=Math.max(max,a,b,c)
 }
 }
 tail=buf.subarray(i)
 }
 assert(!tail.length&&panes>0&&varied>0&&max<=16777215)
 return {count,panes,textured,varied,max,geometryBytes:count*72+lights*56}
}
if(r){
 const cache=stage=>{
 const entry=r.steps.find(s=>s.stage===stage)
 const path='.cache/'+entry.hash;assert.equal(digest(path),entry.hash)
 return path
 }
 let first
 for(const mode of ['closed','open']){
 const bytes=fs.readFileSync(cache('GI-'+mode)),raw=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
 const result=probes(bytes,grid),stats=result.stats
 assert(stats.blocked>0&&stats.edges>0&&stats.invalid===stats.repaired+stats.unresolved)
 let close=0,near=0,sky=0,bounce=0,moved=0
 for(let k=0;k<raw.length;k+=8){
 const t=raw[k+7]
 if(t<.11)close++;else if(t<.30)near++
 sky+=raw[k+1];bounce+=raw[k+5]
 if(first&&Math.abs(t-first[k+7])>1e-6)moved++
 }
 const {spp}=json('.cache/'+r.steps.find(s=>s.stage==='GI-'+mode).key+'.json').inputs
 const nominal=spp*N*6,allocated=nominal+close*Math.floor(3*spp/4)+near*Math.floor(spp/2)
 report.production[mode]={stats,close,near,spp,nominal,allocated,skyGreen:sky/(N*6),bounceGreen:bounce/(N*6),bytes:bytes.length,export:await inspect(cache('export-'+mode),plan.practicals.length+1)}
 if(first){report.doorClearanceChanges=moved;assert(moved>0)}
 first=raw
 }
}
report.limits='Controls are synthetic unit steps on production grid before hardware interpolation. Contact is an AO discontinuity without a ray barrier. Export taps establish texture variation, not measured reflectance. Sample allocation inferred from stored directional distances and compiler settings.'
console.log(report)
fs.writeFileSync(r?'optics/transport.json':'optics/controls.json',JSON.stringify(report,null,2))
