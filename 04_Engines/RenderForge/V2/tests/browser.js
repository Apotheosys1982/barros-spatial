import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {digest} from '../core/ir.js'
import assert from 'node:assert/strict'
export async function offline(fn,file='Solace-V2.html',width=960){
 const b=await chromium.launch({channel:'chrome'}),errors=[]
 try{
 const p=await b.newPage({offline:true,viewport:{width,height:width*9/16}})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error'&&errors.length<4){errors.push(m.text().slice(0,1300));console.error(errors.at(-1))}})
 await p.goto(pathToFileURL(process.cwd()+'/'+file).href)
 await p.waitForFunction(()=>window.rf,null,{timeout:60000})
 await p.evaluate(()=>rf.freeze())
 await fn(p,{file,hash:digest(file),chrome:b.version()})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
export async function inject(p,contents){
 const app=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,platform:'browser',format:'iife',minify:true,write:false})
 await p.addScriptTag({content:app.outputFiles[0].text})
}
