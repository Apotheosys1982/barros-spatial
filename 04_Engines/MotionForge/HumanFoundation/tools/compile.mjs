import {build} from '../../../WorldForge/node_modules/esbuild/lib/main.js'
import {resolve} from 'node:path'
export async function bundle(file,node=false){
 return (await build({entryPoints:[file],bundle:true,write:false,format:node?'esm':'iife',platform:node?'node':'browser',minify:true,nodePaths:[resolve('../../WorldForge/node_modules')],loader:{'.glsl':'text'},legalComments:'inline'})).outputFiles[0].text
}
