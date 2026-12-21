import {pack} from './pack-physics.mjs'
import fs from 'node:fs'
import {build} from 'esbuild'
import {execFileSync} from 'node:child_process'
execFileSync(process.execPath,['native.mjs'],{stdio:'inherit'})
const studio=process.argv.includes('studio')
const js=await build({plugins:[pack],bundle:true,entryPoints:[process.argv.includes('weapon')?'frost/check.js':studio?'studio.js':'game.js'],write:false,minify:true,loader:{'.bin':'binary','.jpg':'dataurl','.webp':'dataurl'},target:'es2022'})
let html=studio?'<!doctype html><style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style><body>':fs.readFileSync('index.html','utf8')
html+='<script>/*'+fs.readFileSync('node_modules/@dimforge/rapier3d-compat/LICENSE')+fs.readFileSync('lib/THREE-LICENSE.txt')+'*/\n'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body></html>'
fs.writeFileSync(studio?'.tmp/studio.html':'WHITEOUT.html',html)
console.log('bytes',Buffer.byteLength(html))
