import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
const {outputFiles:[js]}=await build({entryPoints:['src/studio.mjs'],bundle:true,write:false,minify:true,loader:{'.glb':'binary'},legalComments:'inline'})
write('Atlas.html',read('src/page.html','utf8').replace('__CODE__',()=>js.text.replaceAll('</script','<\\/script')))
