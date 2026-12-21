// Optional bring-your-own tools, @playcanvas/splat-transform 3.13.1, playcanvas 2.25.0.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
const lib=await import(process.env.SPLAT_TRANSFORM||'@playcanvas/splat-transform')
const {Column,DataTable,writeCompressedPly,MemoryFileSystem,MemoryReadFileSystem,readPly,materializeToDataTable,createChunkDataPool}=lib
const p=JSON.parse(fs.readFileSync('gaussian/crown.json')),raw=Buffer.from(p.data,'base64'),N=p.cells
const columns=[],A=(k,f)=>columns.push(new Column(k,Float32Array.from({length:N},(_,i)=>f(i*10))))
for(let j=0;j<3;j++){
 A('xyz'[j],i=>(raw[i+j]/255-.5)*p.span+(j===1?1:0))
 A('scale_'+j,i=>Math.log(.026*(j===1?.6:1)*raw[i+3]/255))
 A('f_dc_'+j,i=>(raw[i+4+j]/255-.5)/.28209479177387814)
}
A('opacity',()=>Math.log(.77/.23))
for(let j=0;j<4;j++)A('rot_'+j,()=>j===0?1:0)
const dataTable=new DataTable(columns),dst=new MemoryFileSystem(),filename='windbreak.compressed.ply'
await writeCompressedPly({filename,dataTable},dst)
const bytes=dst.results.get(filename),src=new MemoryReadFileSystem()
src.set(filename,bytes)
const pool=createChunkDataPool(),read=await readPly(await src.createSource(filename),pool),out=await materializeToDataTable(read,pool)
assert.equal(out.numRows,N)
const bounds=t=>['x','y','z'].map(c=>{const d=t.getColumnByName(c).data;return [Math.min(...d),Math.max(...d)]})
// Compressed PLY reports a half-turn about Z. Compare in canonical world coordinates.
const frame=out.transform
assert(Math.abs(frame.rotation.z-1)<1e-6&&Math.abs(frame.rotation.w)<1e-6&&frame.scale===1&&frame.translation.length()===0)
for(const k of ['x','y']){
 const d=out.getColumnByName(k).data
 for(let i=0;i<N;i++)d[i]*=-1
}
const lattice=t=>Array.from({length:N},(_,i)=>['x','y','z'].map((k,j)=>Math.round(((t.getColumnByName(k).data[i]-(j===1?1:0))/p.span+.5)*255)).join(',')).sort()
assert.deepEqual(lattice(out),lattice(dataTable))
const a=bounds(dataTable),b=bounds(out)
const delta=Math.max(...a.flat().map((v,i)=>Math.abs(v-b.flat()[i])))
assert(delta<.01)
const report={package:'@playcanvas/splat-transform 3.13.1',peer:'playcanvas 2.25.0',license:'MIT',rows:N,latticeCentersMatched:N,frameCorrection:'Rotate 180 degrees around Z per file metadata',native:raw.length,gzipNative:gzipSync(raw).length,ply:bytes.length,gzipPLY:gzipSync(bytes).length,source:a,decoded:b,maxBoundsDeltaM:delta,limitations:'DC color only. No portable representation of the packed per-lobe plant normal and sun response. Point centers, bounds and counts only. No viewer certification.'}
fs.writeFileSync('gaussian/proof/'+filename,bytes)
fs.writeFileSync('gaussian/proof/exchange.json',JSON.stringify(report,null,2))
console.log(report)
