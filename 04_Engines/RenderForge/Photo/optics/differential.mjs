// Display-space step response of the central patch, plus matched pose crops.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {PNG} from 'pngjs'
import {digest} from '../core/ir.js'
const load=key=>JSON.parse(fs.readFileSync('optics/'+key+'.json'))
const photos=key=>PNG.sync.read(fs.readFileSync('optics/'+key+'.png'))
const baseline=load('Continuity'),candidate=load('Solstice')
assert.equal(candidate.hash,digest(candidate.file))
if(fs.existsSync(baseline.file))assert.equal(baseline.hash,digest(baseline.file))
const out={baseline:baseline.hash,candidate:candidate.hash,chrome:candidate.chrome,poses:{},temporal:{},targetBytes:{}}
const boxes={mirror:[238,145,84,80],bath:[190,100,90,68],lounge:[30,140,380,170],shower:[270,70,140,170],pane:[201,80,170,210]}
function y(p,x,j){const i=4*(j*p.width+x);return p.data[i]*.2126+p.data[i+1]*.7152+p.data[i+2]*.0722}
for(const [k,box] of Object.entries(boxes)){
 const [l,t,w,h]=box,a=photos('Continuity-'+k),b=photos('Solstice-'+k)
 assert(a.width===b.width&&a.height===b.height&&a.width===640)
 let mae=0,meanA=0,meanB=0,gradA=0,gradB=0
 for(let j=t;j<t+h;j++)for(let i=l;i<l+w;i++){
 const A=y(a,i,j),B=y(b,i,j)
 meanA+=A/(w*h);meanB+=B/(w*h)
 mae+=Math.abs(A-B)/(w*h)
 gradA+=Math.abs(A-y(a,i+1,j))/(w*h);gradB+=Math.abs(B-y(b,i+1,j))/(w*h)
 }
 out.poses[k]={boxXYWH:box,meanA,meanB,gradA,gradB,mae}
}
for(const b of [baseline,candidate]){
 out.temporal[b.file]={handoffFrame:b.transfer.i,handoff:b.transfer.mae,max:b.transferMax,median:b.medianMs}
 out.targetBytes[b.file]=b.targetEstimateBytes
}
out.targetPixelsSaved=1-candidate.targetEstimateBytes/baseline.targetEstimateBytes
out.limit='RGB-derived display luma in 8-bit code values. Mean absolute horizontal difference measures local spatial contrast, which also changes with illumination and noise. Whole production builds vary in multiple ways. Use the paired single-effect controls from each runtime JSON to isolate mechanisms.'
fs.writeFileSync('optics/differential.json',JSON.stringify(out,null,2))
console.log(out)
