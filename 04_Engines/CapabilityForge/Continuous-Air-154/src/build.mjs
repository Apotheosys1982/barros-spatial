import {readFileSync,writeFileSync,readdirSync,unlinkSync} from 'node:fs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
const get=f=>readFileSync(f,'utf8')
const url='https://alpine-supernova.netlify.app/'
const title='ALPINE — Avalanche Crown'
const description='Choose your rider, race a rival and your ghost down six trails, and link flips, grabs and spins in ALPINE.'
const meta=`<title>${title}</title>
<link rel="apple-touch-icon" href="./alpine.png"><link rel="canonical" href="${url}"><link rel="icon" href="./alpine.png">
<meta name="theme-color" content="#07182b">
<meta name="description" content="${description}">
<meta property="og:type" content="website"><meta property="og:site_name" content="BARROS Spatial">
<meta property="og:title" content="${title}"><meta property="og:url" content="${url}">
<meta property="og:description" content="${description}"><meta property="og:image" content="${url}alpine-card.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="Supernova holding a Weddle grab above Switchback Ridge in ALPINE">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${url}alpine-card.jpg">
<meta name="twitter:image:alt" content="Supernova in flight over a snowy alpine forest">`
const {outputFiles:[js]}=await build({entryPoints:['lab/src/main.js'],target:'es2020',bundle:true,minify:true,write:false,loader:{'.bin':'binary','.mp3':'dataurl','.glsl':'text','.webp':'dataurl','.jpg':'dataurl','.glb':'binary'},legalComments:'inline'})
const file='alpine-'+createHash('sha256').update(js.contents).digest('hex').slice(0,12)+'.js'
for(const f of readdirSync('web'))if(/^alpine-[0-9a-f]{12}\.js$/.test(f)&&f!==file)unlinkSync('web/'+f)
writeFileSync('web/'+file,js.contents)
const cover=`<div id="cover"><video id="intro" muted loop playsinline preload="auto" poster="summit.jpg" src="descent.mp4" aria-hidden="true"></video></div>
<button id="movie" type="button" aria-label="Pause intro video"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="stop" d="M2 1h4v14H2zM10 1h4v14h-4z"/><path class="play" d="M3 1l11 7-11 7z"/></svg><span id="movieLabel">PAUSE</span></button>
<div id="panel" aria-busy="true">`
let html=get('lab/src/index.html')
const pick=html.match(/<div class="pick">.*?<\/div>/)[0]
html=html.replace(/<title>.*?<\/title>/,meta).replace('</style>',get('src/menu.css')+get('src/ride.css')+get('src/watermark.css')+'</style>')
 .replace(/<div id="cover">.*?<div id="panel">/,cover)
 .replace('BARROS Spatial &nbsp; / &nbsp; Identity / 11','BARROS Spatial')
 .replace('<h2>Supernova</h2>','<h2>Supernova Edition</h2><div id="loading" role="status"><span id="bootPhase">Loading mountain…</span><progress id="bar" max="100"></progress><button hidden id="retry">Retry</button></div>')
  .replace('<div id="trails"',get('src/select.html')+'<div id="trails"')
 .replace(pick,'').replace('<div id="options" hidden>','<div id="options" hidden>'+pick)
 .replace('▶ Study the run','▶ Watch the run')
 .replace('__GAME__',()=>get('src/boot.js').replace('__BUNDLE__',file).replace('__SIZE__',js.contents.length))
writeFileSync('web/index.html',html)
writeFileSync('web/_headers','/'+file+'\n  Cache-Control: public, max-age=31536000, immutable\n/index.html\n  Cache-Control: public, max-age=0, must-revalidate\n/\n  Cache-Control: public, max-age=0, must-revalidate\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n')
