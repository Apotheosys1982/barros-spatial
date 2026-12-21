import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const js=(await build({stdin:{contents:"import * as K from './src/kit.js';import style from './src/ui.css';document.querySelector('style').textContent=style;const r=document.querySelector('main');K.install(r);K.book(r,K.freshKit(),()=>{},()=>{})",resolveDir:process.cwd()},bundle:true,write:false,loader:{'.png':'dataurl','.css':'text'}})).outputFiles[0].text
const b=await chromium.launch({channel:'chrome'}),report={}
try{for(const [width,height,name] of [[1152,720,'desktop'],[844,390,'compact']]){
 const p=await b.newPage({viewport:{width,height},offline:true})
 await p.setContent('<style></style><main id="pf"><div class="veil"></div></main>')
 await p.addScriptTag({content:js});await p.waitForTimeout(300)
 report[name]=await p.evaluate(()=>{let r=document.querySelector('.folio');return {icons:document.querySelectorAll('.glyph').length,overflow:r.scrollHeight-r.clientHeight,wide:r.scrollWidth-r.clientWidth}})
 await p.screenshot({path:'direction/'+name+'.png'})
}}finally{await b.close()}
fs.writeFileSync('direction/check.json',JSON.stringify(report,null,2));console.log(report)
