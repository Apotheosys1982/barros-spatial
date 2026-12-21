import fs from 'node:fs'
import * as T from 'three'
import {build} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const plan=JSON.parse(fs.readFileSync('plan.json'))
const {outputFiles}=await build({entryPoints:['station.js'],format:'esm',bundle:true,platform:'node',write:false,external:['three','three/*']})
fs.mkdirSync('.tmp',{recursive:true});fs.writeFileSync('.tmp/shell.mjs',outputFiles[0].contents)
const {shell}=await import('./.tmp/shell.mjs')
const a=[]
for(const [x,y,z,r,g,b] of plan.light)a.push(1,x,y,z,r,g,b,11,2,0,0,0,0,0)
a.push(0,...plan.moon,1.24,1.55,2.03,0,0,0,0,0,0,0)
for(const {id,args:[x,y,z,w,h,d]} of [...shell(),{id:'floor',args:[0,-.1,0,60,.2,70]}]){
 const g=new T.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed()
 for(let i=0;i<108;i+=9)a.push(...g.attributes.position.array.slice(i,i+9),0,0,0,...(id==='floor'?[.45,.52,.63]:[.22,.26,.32]),...(id==='reactor'?[.02,1.1,1.45]:[0,0,0]))
}
const bin=Buffer.from(Float32Array.from(a).buffer),argv=[plan.light.length+1,48,2,3,'gi.bin',...plan.grid,.24,.37,.62,.56,.65,.84].map(String)
const sha=b=>createHash('sha256').update(b).digest('hex')
const key=sha(Buffer.concat([fs.readFileSync('lib/bake.cpp'),bin,Buffer.from(argv.join(','))]))
if(fs.existsSync('assets/field.json')&&fs.existsSync('assets/field.bin')){
const v=JSON.parse(fs.readFileSync('assets/field.json'))
if(v.key===key&&v.hash===sha(fs.readFileSync('assets/field.bin'))){console.log('reuse native field');process.exit()}
}
fs.writeFileSync('.tmp/geometry.bin',bin)
execFileSync('clang++',['-std=c++17','-O3','-ffp-contract=off','lib/bake.cpp','-o','.tmp/trace'])
execFileSync('./trace',argv,{cwd:'.tmp'})
const arr=new Float32Array(new Uint8Array(fs.readFileSync('.tmp/gi.bin')).buffer),n=36*10*22
const data=Buffer.alloc(n*4)
for(let i=0;i<n;i++)for(let c=0;c<4;c++){
 let v=0
 for(let j=0;j<6;j++){const k=8*(i+j*n);v+=c===3?arr[k+3]:arr[k+c]+arr[k+c+4]}
 if(!isFinite(v))throw Error('nonfinite GI')
 data[i*4+c]=Math.min(255,Math.round(Math.sqrt(v/6)*(c===3?255:126)))
}
fs.writeFileSync('assets/field.bin',data)
fs.writeFileSync('assets/field.json',JSON.stringify({key,hash:sha(data),argv}))
