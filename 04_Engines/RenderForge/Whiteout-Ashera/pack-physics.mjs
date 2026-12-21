// Rapier compat ships inline base64. Store compressed WASM in the HTML,
// restore it at initialization and keep the native wrapper unchanged.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
export const pack={name:'inline-wasm',setup(build){
 build.onLoad({filter:/rapier\.mjs$/},args=>{
  const source=fs.readFileSync(args.path,'utf8')
  const contents=source.replace(/\w+\.toByteArray\("(AGFzbQ[A-Za-z0-9+/=]+)"\)\.buffer/,(_,data)=>{
   const gz=gzipSync(Buffer.from(data,'base64'),{level:9})
   return 'yield new Response(new Blob([Uint8Array.from(atob("'+gz.toString('base64')+'"), x=>x.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()'
  })
  if(contents===source)throw Error('Changed Rapier package')
  return {contents,loader:'js'}
 })
}}
