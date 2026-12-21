import fs from 'node:fs'
import {grid,run} from './grid.js'
const {xyz}=grid(),ref=xyz.slice()
const {instance}=await WebAssembly.instantiate(fs.readFileSync('ridge.wasm'))
// Translate shared scalar equations locally for arithmetic parity.
const src=fs.readFileSync('ridge.cpp','utf8').split('double mix')[1].split('static float')[0]
const terrain=Function('hash','function mix'+src.replace(/double (\w+)\(/g,'function $1(').replaceAll('double ','').replaceAll('auto ','let ').replaceAll('int ','let ').replaceAll('__builtin_','Math.').replaceAll('Math.fabs','Math.abs')+';return terrain')((x,z)=>{
 let n=Math.imul(x,1597334677)^Math.imul(z,3812015801)
 n=Math.imul(n^(n>>>16),2246822519)
 return ((n^(n>>>13))>>>0)/2147483648-1
})
function js(){for(let i=0;i<ref.length;i+=3)ref[i+1]=terrain(ref[i],ref[i+2])}
function cpp(){run(instance.exports,xyz)}
const result={node:process.version,vertices:ref.length/3,js:[],cpp:[]}
for(let i=0;i<10;i++)for(const fn of i%2?[js,cpp]:[cpp,js]){
 const t=performance.now();fn();if(i>1)result[fn.name].push(performance.now()-t)
}
result.maxError=xyz.reduce((v,x,i)=>Math.max(v,Math.abs(x-ref[i])),0)
if(!(result.maxError<1e-4))throw Error(JSON.stringify(result))
console.log(JSON.stringify(result,null,2))
