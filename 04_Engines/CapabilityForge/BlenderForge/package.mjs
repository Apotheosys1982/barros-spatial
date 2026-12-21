import {createRequire} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
const require=createRequire(path.resolve('../../Frontier-Party/package.json'))
const {build}=require('esbuild')
const {outputFiles}=await build({entryPoints:['review.js'],bundle:true,minify:true,write:false,nodePaths:[path.resolve('../../Frontier-Party/node_modules')],legalComments:'inline'})
const {bench}=JSON.parse(fs.readFileSync('proof/summary.json'))
const files=Object.fromEntries(Object.keys(bench).filter(k=>k!=='empty').map(k=>[k,fs.readFileSync(k+'.glb').toString('base64')]))
const html=fs.readFileSync('review.html','utf8').replace('/*DATA*/',()=> 'const files='+JSON.stringify(files)+',bench='+JSON.stringify(bench)).replace('/*APP*/',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync('BlenderForge.html',html+'<!--'+fs.readFileSync('../../Frontier-Party/node_modules/three/LICENSE','utf8')+'-->')
