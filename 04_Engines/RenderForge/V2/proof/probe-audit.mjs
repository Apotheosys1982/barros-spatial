// Reproducible tests for lost light across opaque boundaries. Run from V2.
import {probes} from '../core/probes.js'
import {DataUtils} from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {digest,json} from '../core/ir.js'
const r=json('proof/Continuity-compile.json')
const grid=json('generated/Continuity.json').grid
const [X,Y,Z]=grid.counts,N=X*Y*Z
const profile={build:r.output,grid,fields:{},control:{}}
for(const mode of ['closed','open']){
 const rec=r.steps.find(v=>v.stage==='GI-'+mode)
 const file='.cache/'+rec.hash
 assert.equal(digest(file),rec.hash)
 const source=new Float32Array(new Uint8Array(fs.readFileSync(file)).buffer)
 const result=probes(new Uint8Array(source.buffer),grid)
 const invalid=source.filter((v,i)=>i%8===7&&v<.035).length
 const edge=source.filter((v,i)=>i%8===7&&v<.30).length
 profile.fields[mode]={...result.stats,nearDirections:edge,allDirections:N*6,veryCloseDirections:invalid}
 assert(result.stats.nonfinite===0&&result.stats.blocked>0&&edge>0)
}
function measurement(kind,barrier){
 const arr=new Float32Array(N*6*8)
 const axis=kind==='wet'?2:0
 const wall=kind==='wet'?grid.walls[1]:grid.walls[0]
 const other=kind==='wet'?grid.walls[0]:null
 const coord=(i,j)=>grid.lo[j]+i*(grid.hi[j]-grid.lo[j])/(grid.counts[j]-1)
 const index=Math.floor((wall-grid.lo[axis])/(grid.hi[axis]-grid.lo[axis])*(grid.counts[axis]-1))
 const pos=(x,y,z)=>x+X*y+X*Y*z
 for(let j=0;j<6;j++)for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++){
  const cursor=8*(j*N+pos(x,y,z))
  const dark=(axis===0?x:z)<=index
  arr[cursor+4]=+!dark
  arr[cursor+7]=kind==='obstacle'&&barrier&&j===0&&x===index?.10:.48
 }
 const walls=barrier&&kind!=='obstacle'?grid.walls:[90,90]
 const out=probes(new Uint8Array(arr.buffer),{...grid,walls})
 const offset=axis===0?pos(index,5,14):pos(29,5,index)
 return DataUtils.fromHalfFloat(out.bounce.value.image.data[offset*4])
}
for(let mode of ['division','wet','obstacle']){
 const pass=measurement(mode,false),block=measurement(mode,true)
 assert(pass>0&&block===0)
 profile.control[mode]={oneChannelFromBrightNeighborWithoutBlocking:pass,withBlocking:block}
}
profile.limit='Synthetic unit step through production denoiser on actual grid. The two architectural checks use the built-in partition coordinates. The obstacle check uses short first-hit clearance. Does not establish correctness of all geometry or continuous shader lookups.'
fs.writeFileSync('proof/probe-audit.json',JSON.stringify(profile,null,2))
console.log(profile)
