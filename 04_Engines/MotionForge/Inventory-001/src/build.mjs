import {build} from 'esbuild'
import fs from 'node:fs'
const {outputFiles:[out]}=await build({entryPoints:['src/viewer.js'],bundle:true,write:false,loader:{'.glb':'binary'},minify:true,legalComments:'inline'})
const html=fs.readFileSync('src/viewer.html','utf8')
fs.writeFileSync('assets/Walk.html',html.replace('/*bundle*/',()=>out.text.replaceAll('</script','<\\/script')))
