import fs from 'node:fs'
import {performance} from 'node:perf_hooks'
import {sha,ABI,digest} from './ir.js'
export function atomic(file,buf){
 const tmp=file+'.'+process.pid+'.tmp'
 let handle=fs.openSync(tmp,'wx')
 try{
 fs.writeFileSync(handle,buf);fs.closeSync(handle);handle=undefined
 fs.renameSync(tmp,file)
 }finally{
 if(handle!==undefined)fs.closeSync(handle)
 if(fs.existsSync(tmp))fs.unlinkSync(tmp)
 }
}
export class Store{
 constructor(root='.cache'){this.root=root;fs.mkdirSync(root,{recursive:true});this.log=[]}
 async get(stage,inputs,make){
 const start=performance.now(),key=sha(JSON.stringify([ABI,stage,inputs])),pointer=this.root+'/'+key+'.json'
 let hit=false,buf,hash
 try{
 const record=JSON.parse(fs.readFileSync(pointer))
 if(sha(JSON.stringify([ABI,stage,record.inputs]))!==key)throw Error('Cache index mismatch')
 hash=record.hash
 if(!/^[0-9a-f]{64}$/.test(hash))throw Error()
 buf=fs.readFileSync(this.root+'/'+hash)
 hit=sha(buf)===hash
 }catch{}
 if(!hit){
 buf=Buffer.from(await make());hash=sha(buf)
 const dest=this.root+'/'+hash
 if(!fs.existsSync(dest)||digest(dest)!==hash)atomic(dest,buf)
 atomic(pointer,JSON.stringify({hash,inputs}))
 }
 this.log.push({stage,key,hash,hit,ms:+(performance.now()-start).toFixed(2),bytes:buf.length})
 return {hash,buf}
 }
}
