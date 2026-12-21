import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {sha} from '../inherited/ir.js'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const cwd=fs.mkdtempSync(join(tmpdir(),'PocketForge-'))
const cmd=(name,args)=>execFileSync(name,args,{cwd,encoding:'utf8',maxBuffer:2e6})
try{
 for(const f of ['src','art','inherited','THREE-LICENSE.txt','package.json','package-lock.json','data','tools','study'])fs.cpSync(f,join(cwd,f),{recursive:true})
 fs.mkdirSync(join(cwd,'dist'));fs.mkdirSync(join(cwd,'evidence'))
 const result={node:process.version,platform:process.platform,arch:process.arch,npm:cmd('npm',['--version']).trim(),install:cmd('npm',['ci','--offline','--no-audit','--no-fund']),files:{}}
 for(const script of ['world','story','map-tests','schema','build','gallery'])cmd('node',['tools/'+script+'.mjs'])
 for(const f of ['data/world.json','data/lab.json','data/manifest.json','data/agent.json','data/world.schema.json','dist/Gallery.html','dist/Editor.html','dist/Laboratory.html','dist/Lanternwood.html']){
  const a=sha(fs.readFileSync(f)),b=sha(fs.readFileSync(join(cwd,f)))
  result.files[f]=b;assert.equal(a,b,'clean build '+f)
 }
 fs.writeFileSync('evidence/clean.json',JSON.stringify(result,null,1))
 console.log(Object.keys(result.files).length,'matches')
}finally{fs.rmSync(cwd,{recursive:true,force:true})}
