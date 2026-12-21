import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
const out=resolve(process.argv[2]||'web-dist')
fs.mkdirSync(out,{recursive:true})
const html=fs.readFileSync('WHITEOUT.html','utf8')
const svg=html.match(/<svg viewBox="0 0 56 40".*?<\/svg>/)[0]
const icons=[]
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true})
 for(const n of [180,192,512]){
 const src='mark-'+n+'.png'
 await page.setViewportSize({width:n,height:n})
 await page.setContent('<style>body{margin:0;display:grid;place-items:center;height:100vh;background:linear-gradient(160deg,#175683,#041328 70%)}svg{width:64vw;fill:none;stroke:#aaf5ff;stroke-width:3}</style>'+svg)
 await page.screenshot({path:out+'/'+src})
 if(n!==180)icons.push({src,type:'image/png',sizes:n+'x'+n,purpose:'any'})
 }
}finally{await browser.close()}
fs.writeFileSync(out+'/manifest.webmanifest',JSON.stringify({name:'WHITEOUT',short_name:'WHITEOUT',id:'/',scope:'/',start_url:'/',display:'fullscreen',display_override:['fullscreen','standalone'],orientation:'landscape',theme_color:'#071328',background_color:'#071328',icons}))
fs.writeFileSync(out+'/index.html',html.replace('</head>','<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/mark-180.png"><link rel="icon" href="/mark-192.png"></head>'))
const files=fs.readdirSync(out)
if(files.length!==5)throw new Error('Inspect distribution directory')
console.log(files)
