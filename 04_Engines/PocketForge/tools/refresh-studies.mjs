// Produce a second set. Preserve the sealed images for explicit comparison.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const f='tools/.refresh.mjs'
fs.mkdirSync('recheck',{recursive:true})
for(const k of ['study','second']){
 try{
  fs.writeFileSync(f,fs.readFileSync('tools/'+k+'.mjs','utf8').replaceAll("'study/","'recheck/").replaceAll("'data/","'recheck/"))
  execFileSync('node',[f],{stdio:'inherit'})
 }finally{fs.unlinkSync(f)}
}
