import {chromium} from 'playwright-core'
import {sharp} from './chrome.mjs'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1200,height:630}})
 const hero=fs.readFileSync('local/hero2945.jpg').toString('base64')
 await page.setContent(`<style>*{margin:0}body{overflow:hidden;background:#071a31;font-family:Arial;color:white}img{position:absolute;height:740px;left:149px;top:-58px}section{position:absolute;inset:0;background:linear-gradient(90deg,#061629 10%,#06172bde 33%,transparent 63%),linear-gradient(0deg,#07152c80,transparent 55%);padding:177px 0 0 76px}h1{font:italic 1000 151px/.94 Arial;letter-spacing:-12px;margin:20px 0 15px -9px}p{font:bold 27px Arial;letter-spacing:7px;color:#ff8946}header{font:bold 18px Menlo;letter-spacing:4px;color:#d5f6ff;display:flex;align-items:center;gap:15px}svg{width:54px}</style><img src="data:image/jpeg;base64,${hero}"><section><header><svg viewBox="0 0 100 72"><path fill="#ff813d" d="M0 72 34 5 54 42 66 18 100 72H84L67 43 54 67 34 30 14 72Z"/></svg>BARROS SPATIAL</header><h1>ALPINE</h1><p>SUPERNOVA EDITION</p></section>`)
 await page.screenshot({path:'web/alpine-card.jpg',type:'jpeg',quality:94})
 await sharp('web/alpine-card.jpg').resize(600).toFile('local/card.jpg')
 const logo=Buffer.from('<svg width="1024" height="1024" viewBox="0 0 1024 1024"><defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="#1b4c6f"/><stop offset="1" stop-color="#06152b"/></linearGradient></defs><rect x="61" y="61" width="902" height="902" rx="212" fill="url(#b)"/><circle cx="694" cy="325" r="103" fill="#ff803f"/><path fill="white" d="M141 736 403 248 552 524 645 358 887 736H759L646 557 549 729 403 459 253 736Z"/><path d="M545 726 645 358 552 524Z" fill="#9ae6ff"/></svg>')
 await sharp(logo).resize(192).png().toFile('web/alpine.png')
 fs.mkdirSync('local/Game.iconset',{recursive:true})
 for(const n of [16,32,128,256,512])for(const s of [1,2])await sharp(logo).resize(n*s).png().toFile('local/Game.iconset/icon_'+n+'x'+n+(s===2?'@2x':'')+'.png')
}finally{await browser.close()}
