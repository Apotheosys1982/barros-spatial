// Re-estimate thread frequency directly from the unscaled source. Benchmark
// only recipe fields here. Whole scene memory and timing are measured elsewhere.
import {PNG} from 'pngjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {outputFiles:[b]}=await build({entryPoints:['materials/look.js'],loader:{'.png':'empty'},bundle:true,write:false,platform:'node',format:'esm'})
const {basket,pile,yarnFilter}=await import('data:text/javascript;base64,'+Buffer.from(b.contents).toString('base64'))
const p=PNG.sync.read(fs.readFileSync('maps/woven.png')),n=p.width/2-12
function dominant(axis,q){
 const v=new Float32Array(n)
 for(let x=0;x<n;x++)for(let y=0;y<n;y++)v[axis?y:x]+=p.data[((q*(n+12)+6+y)*p.width+n+18+x)*4+1]/n
 const f=[]
 for(let k=6;k<=n/2;k++){
  let re=0,im=0
  for(let i=0;i<n;i++){let phi=i*2*Math.PI*k/n;re+=v[i]*Math.cos(phi);im-=v[i]*Math.sin(phi)}
  f.push({cycles:k,amplitude:Math.hypot(im,re)/n,phase:Math.atan2(im,re)})
 }
 return f.sort((a,b)=>b.amplitude-a.amplitude).slice(0,3)
}
const report={periods:{linen:[dominant(0,0),dominant(1,0)],cane:[dominant(0,1),dominant(1,1)]},cases:[]}
function slope(a,n){
 let s=0
 for(let i=n;i<a.length;i++)s+=(a[i]-a[i-1])**2+(a[i]-a[i-n])**2
 return Math.sqrt(s/(a.length-n))
}
for(const [kind,n] of [['linen',615],['cane',512],['boucle',1254],['boucle',768],['boucle',615]]){
 let seed=335
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)
 const a=performance.now(),raw=kind==='boucle'?pile(n,.32,rnd):basket(n,kind,rnd),b=performance.now(),filtered=yarnFilter(raw,n),c=performance.now()
 const before=slope(raw,n),after=slope(filtered,n)
 assert.ok(after>0&&after<before)
 report.cases.push({kind,n,temporaryBytes:raw.byteLength+filtered.byteLength,generateMs:b-a,filterMs:c-b,rmsSlope:[before,after]})
}
console.log(report.cases)
fs.writeFileSync('textile/calibration.json',JSON.stringify(report,null,2))
