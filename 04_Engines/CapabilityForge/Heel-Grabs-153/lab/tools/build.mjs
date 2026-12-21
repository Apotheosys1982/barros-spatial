import "./check.mjs"
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
const {outputFiles:[js]}=await build({target:'es2020',entryPoints:['src/main.js'],bundle:true,minify:true,write:false,loader:{'.bin':'binary','.mp3':'dataurl','.glsl':'text','.webp':'dataurl','.jpg':'dataurl','.glb':'binary'},legalComments:'inline'})
write('ALPINE.html',read('src/index.html','utf8').replace('__BOARD__','data:image/jpeg;base64,'+read('references/supernova.jpg').toString('base64')).replace('__GAME__',()=>js.text.replaceAll('</script','<\\/script')))
