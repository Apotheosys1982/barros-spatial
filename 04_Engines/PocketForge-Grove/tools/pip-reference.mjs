import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {save} from './browser.mjs'
const js=(await build({stdin:{contents:"import {atlas} from './src/sprites.js';window.pip=atlas('tabby')",resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage()
await p.addScriptTag({content:js})
save('evidence/pip.png',await p.evaluate(()=>{
 const c=document.createElement('canvas');c.width=960;c.height=480;const g=c.getContext('2d');g.fillStyle='#92bfad';g.fillRect(0,0,960,480);g.imageSmoothingEnabled=false
 for(let i=0;i<8;i++)g.drawImage(pip.c,0,i*48,48,48,i%4*240,(i>>2)*240,240,240)
 return c.toDataURL()
}));await b.close()
