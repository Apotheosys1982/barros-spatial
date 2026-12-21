// No compilation. Use the existing production binary and ABI with a 12 mm slab.
import fs from 'node:fs'
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {digest} from '../core/ir.js'
const tracer=resolve('.cache/tracer'),cwd=fs.mkdtempSync('optics/fixture-')
const report={tracer:digest(tracer),source:digest('bake.cpp'),axis:'X',thicknessM:.012,spp:2,bounces:1,results:{}}
const start=performance.now()
try{
 for(const kind of ['open','opaque','legacy','white','glass','fraction','overflow']){
 const header=[1,0,0,0,0,0,0,1,2,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0]
 const data=header.slice()
 for(const x of (kind==='open'?[-1]:[-.006,.006])){
 const a=[x,-256,-256],b=[x,256,-256],c=[x,256,256],d=[x,-256,256]
 const centroid=kind==='legacy'||kind==='white'?.1:0
 const tap=kind==='glass'?-1:kind==='white'?16777215:kind==='fraction'?.5:kind==='overflow'?16777216:0
 for(const p of [[a,b,c],[a,c,d]])data.push(...p.flat(),tap,Math.max(0,tap),Math.max(0,tap),centroid,centroid,centroid,0,0,0)
 }
 fs.writeFileSync(cwd+'/geometry.bin',new Float32Array(data))
 const proc=spawnSync(tracer,['2','2','1','1','result.raw','-.45','-.15','-.4','.45','.15','.4','1','1','1','1','1','1'],{cwd})
 if(kind==='fraction'||kind==='overflow'){
 assert.equal(proc.status,6)
 report.results[kind]={exit:proc.status};continue
 }
 assert.equal(proc.status,0)
 const buf=fs.readFileSync(cwd+'/result.raw')
 assert.equal(buf.length,1520640)
 const raw=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4)
 let n=0,sky=0,bounce=0
 // Evaluate the right-facing lobe on the left side of the wall.
 for(let i=0;i<7920;i++)if(i%36<18){sky+=raw[i*8];bounce+=raw[i*8+4];n++}
 report.results[kind]={n,sky:sky/n,bounce:bounce/n}
 }
}finally{fs.rmSync(cwd,{recursive:true})}
report.ms=performance.now()-start
report.limit='White sky, black light sources. Open control moves the opaque plane behind the measured lobe rather than through it.'
const {opaque,white,legacy,glass}=report.results
assert(report.results.open.sky===1)
assert(opaque.sky===0&&opaque.bounce===0)
assert(Math.abs(legacy.bounce-.10)<.001&&Math.abs(white.bounce-.73)<.001)
assert(glass.sky>.65&&glass.sky<.92)
console.log(report)
fs.writeFileSync('optics/slab.json',JSON.stringify(report,null,2))
